import {BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository, In} from 'typeorm';
import {Ticket} from './entities/ticket.entity';
import {CreateTicketDto} from './dto/create-ticket.dto';
import {UpdateTicketDto} from './dto/update-ticket.dto';
import {TicketStatus} from "../../comon/enum";
import {TicketLog} from "../ticket-logs/entities/ticket-log.entity";
import {TicketAssignment} from "../ticket-assignments/entities/ticket-assignment.entity";
import {User} from "../users/entities/user.entity";
import {CategoriesService} from "../categories/category.service";
import {ApiResponse} from "../../comon/interfaces/api-response.interface";
import {ResponseHelper} from "../../comon/helpers/response.helper";
import {QueryTicketDto} from "./dto/query-ticket.dto";
import {UpdateTicketStatusDto} from "./dto/update-ticket-status.dto";
import {UpdateTicketPriorityDto} from "./dto/update-ticket-priority.dto";
import {AssignTicketDto} from "./dto/assign-ticket.dto";
import {RateTicketDto} from "./dto/rate-ticket.dto";

import {NotificationService} from "../notifications/notification.service";
import {TelegramService} from "../telegram/telegram.service";
import {PermissionService} from "../permissions/permission.service";

interface PaginatedTickets {
    data: Ticket[];
    meta: Record<string, number>;
}

const ALLOWED_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
    [TicketStatus.OPEN]: [TicketStatus.ASSIGNED, TicketStatus.IN_PROGRESS, TicketStatus.PENDING, TicketStatus.RESOLVED, TicketStatus.CLOSED],
    [TicketStatus.ASSIGNED]: [TicketStatus.OPEN, TicketStatus.IN_PROGRESS, TicketStatus.PENDING, TicketStatus.RESOLVED, TicketStatus.CLOSED],
    [TicketStatus.IN_PROGRESS]: [TicketStatus.OPEN, TicketStatus.ASSIGNED, TicketStatus.PENDING, TicketStatus.RESOLVED, TicketStatus.CLOSED],
    [TicketStatus.PENDING]: [TicketStatus.OPEN, TicketStatus.ASSIGNED, TicketStatus.IN_PROGRESS, TicketStatus.RESOLVED, TicketStatus.CLOSED],
    [TicketStatus.RESOLVED]: [TicketStatus.OPEN, TicketStatus.ASSIGNED, TicketStatus.IN_PROGRESS, TicketStatus.PENDING, TicketStatus.CLOSED],
    [TicketStatus.CLOSED]: [TicketStatus.OPEN, TicketStatus.ASSIGNED, TicketStatus.IN_PROGRESS, TicketStatus.PENDING, TicketStatus.RESOLVED],
};

@Injectable()
export class TicketService {
    private readonly logger = new Logger(TicketService.name);

    constructor(
        @InjectRepository(Ticket)
        private readonly ticketRepo: Repository<Ticket>,
        @InjectRepository(TicketLog)
        private readonly ticketLogRepo: Repository<TicketLog>,
        @InjectRepository(TicketAssignment)
        private readonly ticketAssignmentRepo: Repository<TicketAssignment>,
        @InjectRepository(User)
        private readonly userRepo: Repository<User>,
        private readonly categoriesService: CategoriesService,
        private readonly notificationService: NotificationService,
        private readonly telegramService: TelegramService,
        private readonly permissionService: PermissionService,
    ) {
    }

    async create(dto: CreateTicketDto): Promise<ApiResponse<Ticket>> {
        try {
            let slaDueAt: Date | undefined = dto.slaDueAt ? new Date(dto.slaDueAt) : undefined;
            if (!slaDueAt) {
                const now = new Date();
                const hoursMap: Record<string, number> = {
                    CRITICAL: 2,
                    HIGH: 4,
                    MEDIUM: 24,
                    LOW: 48,
                };
                const hours = hoursMap[(dto.priority || 'MEDIUM').toUpperCase()] || 24;
                slaDueAt = new Date(now.getTime() + hours * 3_600_000);
            }

            let assignedAgentId = dto.assignedAgentId || null;

            // Strict department agent filtering: ensure ticket is assigned ONLY to an agent in the category's department
            if (dto.categoryId) {
                try {
                    const categoryRes = await this.categoriesService.findOne(dto.categoryId);
                    const category = categoryRes?.data;
                    const deptId = category?.department_id || category?.department?.id;

                    if (deptId) {
                        const departmentAgents = await this.userRepo.find({
                            where: { departmentId: deptId, isActive: true },
                        });

                        if (departmentAgents.length > 0) {
                            const isAgentInDept = assignedAgentId && departmentAgents.some((a) => a.id === assignedAgentId);
                            if (!isAgentInDept) {
                                assignedAgentId = departmentAgents[0].id;
                            }
                        }
                    }
                } catch (cErr: any) {
                    this.logger.warn(`Failed department agent filtering for category ${dto.categoryId}: ${cErr?.message || cErr}`);
                }
            }

            const ticket = this.ticketRepo.create({
                ...dto,
                assignedAgentId: assignedAgentId || undefined,
                slaDueAt,
                ticketNumber: await this.generateTicketNumber(),
                status: assignedAgentId ? TicketStatus.ASSIGNED : TicketStatus.OPEN,
            });

            const saved = await this.ticketRepo.save(ticket);

            // Record ticket assignment log if assigned
            if (saved.assignedAgentId) {
                try {
                    const assignment = this.ticketAssignmentRepo.create({
                        ticketId: saved.id,
                        assignedToId: saved.assignedAgentId,
                        assignedById: saved.customerId || saved.assignedAgentId,
                        assignedAt: new Date(),
                    });
                    await this.ticketAssignmentRepo.save(assignment);
                } catch (aErr: any) {
                    this.logger.warn(`Failed to log ticket assignment: ${aErr?.message || aErr}`);
                }
            }

            // Broadcast new ticket notification to Telegram
            try {
                void this.telegramService.notifyNewTicket(saved);
            } catch (tErr: any) {
                this.logger.warn(`Failed to send Telegram creation notification: ${tErr?.message || tErr}`);
            }

            if (saved.assignedAgentId) {
                try {
                    const ticketNum = saved.ticketNumber ? `#${saved.ticketNumber}` : `#${saved.id.slice(0, 8)}`;
                    await this.notificationService.create({
                        userId: saved.assignedAgentId,
                        title: 'New Ticket Assigned',
                        body: `You have been assigned ticket ${ticketNum}: "${saved.subject}"`,
                    });
                } catch (err: any) {
                    this.logger.error(`Failed to send creation notification to agent ${saved.assignedAgentId}: ${err?.message || err}`);
                }
            }

            return ResponseHelper.success('Ticket created successfully', saved);
        } catch (err: any) {
            this.logger.error(`Ticket creation failed: ${err?.stack || err?.message || err}`);
            throw err;
        }
    }

    async findAll(query: QueryTicketDto): Promise<ApiResponse<PaginatedTickets>> {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;

        const qb = this.ticketRepo
            .createQueryBuilder('ticket')
            .leftJoinAndSelect('ticket.customer', 'customer')
            .leftJoinAndSelect('ticket.assignedAgent', 'assignedAgent')
            .leftJoinAndSelect('ticket.category', 'category')
            .orderBy('ticket.createdAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);

        if (query.status) {
            qb.andWhere('ticket.status = :status', {status: query.status});
        }

        if (query.priority) {
            qb.andWhere('ticket.priority = :priority', {priority: query.priority});
        }

        if (query.categoryId) {
            qb.andWhere('ticket.categoryId = :categoryId', {
                categoryId: query.categoryId,
            });
        }

        if (query.assignedAgentId) {
            qb.andWhere('ticket.assignedAgentId = :assignedAgentId', {
                assignedAgentId: query.assignedAgentId,
            });
        }

        if (query.customerId) {
            qb.andWhere('ticket.customerId = :customerId', {
                customerId: query.customerId,
            });
        }

        if (query.dueBefore) {
            qb.andWhere('ticket.slaDueAt <= :dueBefore', {
                dueBefore: query.dueBefore,
            });
        }

        if (query.q) {
            qb.andWhere(
                '(ticket.subject ILIKE :q OR ticket.description ILIKE :q OR ticket.ticketNumber ILIKE :q)',
                {q: `%${query.q}%`},
            );
        }

        const [data, total] = await qb.getManyAndCount();
        return ResponseHelper.success('Tickets fetched successfully', {
            data,
            meta: {page, limit, total, totalPages: Math.ceil(total / limit)},
        });
    }

    async findOne(id: string): Promise<ApiResponse<Ticket>> {
        const ticket = await this.findEntity(id);
        return ResponseHelper.success('Ticket fetched successfully', ticket);
    }

    async update(id: string, dto: UpdateTicketDto): Promise<ApiResponse<Ticket>> {
        const ticket = await this.findEntity(id);

        if (dto.categoryId) {
            await this.categoriesService.assertExists(dto.categoryId);
        }
        if (dto.assignedAgentId) {
            await this.assertUserExists(dto.assignedAgentId, 'Agent');
        }

        Object.assign(ticket, dto);
        const saved = await this.ticketRepo.save(ticket);
        return ResponseHelper.success('Ticket updated successfully', saved);
    }

    async UpdateStatus(
        id: string,
        dto: UpdateTicketStatusDto,
        actorId: string,
        user?: any,
    ): Promise<ApiResponse<Ticket>> {
        const ticket = await this.findEntity(id);
        const from = ticket.status;
        const to = dto.status;

        // Authorize status update:
        // Users with tickets:update permission can transition tickets.
        // The customer who created the ticket can mark it as RESOLVED or CLOSED.
        const isOwner = ticket.customerId === actorId;
        const roleId = user?.roleId || user?.role_id;
        let hasUpdatePermission = false;

        if (roleId) {
            try {
                const perms = await this.permissionService.getPermissionsForRole(roleId);
                hasUpdatePermission = perms.includes('*') || perms.includes('tickets:update');
            } catch {
                hasUpdatePermission = false;
            }
        } else if (user?.role?.name) {
            const rName = String(user.role.name).toLowerCase();
            hasUpdatePermission = rName.includes('admin') || rName.includes('agent') || rName.includes('manager');
        }

        if (!hasUpdatePermission) {
            if (!isOwner) {
                throw new ForbiddenException('You do not have permission to update this ticket status.');
            }
            if (to !== TicketStatus.RESOLVED && to !== TicketStatus.CLOSED) {
                throw new ForbiddenException('Customers can only mark their tickets as Resolved or Closed.');
            }
        }

        if (from == to) {
            return ResponseHelper.success('Ticket status unchanged', ticket);
        }

        const allowedNext = ALLOWED_TRANSITIONS[from] ?? [];
        if (!allowedNext.includes(to)) {
            throw new BadRequestException(
                `Cannot transition ticket status from "${from}" to "${to}"`,
            );
        }

        ticket.status = to;

        const now = new Date();
        if (to === TicketStatus.IN_PROGRESS && !ticket.firstResponseAt) {
            ticket.firstResponseAt = now;
        }
        if (to === TicketStatus.RESOLVED) {
            ticket.resolvedAt = now;
        }
        if (to === TicketStatus.CLOSED) {
            ticket.closedAt = now;
        }

        const saved = await this.ticketRepo.save(ticket);
        await this.logChange(id, actorId, 'STATUS_CHANGE', from, to);

        const ticketNum = ticket.ticketNumber ? `#${ticket.ticketNumber}` : `#${ticket.id.slice(0, 8)}`;
        const statusText = to.replace(/_/g, ' ');

        // Notify customer on status update
        if (ticket.customerId && ticket.customerId !== actorId) {
            try {
                await this.notificationService.create({
                    userId: ticket.customerId,
                    title: `Ticket ${statusText}`,
                    body: `Your ticket ${ticketNum} "${ticket.subject}" status was updated to ${statusText}.`,
                });
            } catch (err: any) {
                this.logger.error(`Failed to send status update notification to customer ${ticket.customerId}: ${err?.message || err}`);
            }
        }

        // Notify assigned agent if someone else updated the status
        if (ticket.assignedAgentId && ticket.assignedAgentId !== actorId) {
            try {
                await this.notificationService.create({
                    userId: ticket.assignedAgentId,
                    title: `Ticket Status Updated`,
                    body: `Ticket ${ticketNum} "${ticket.subject}" status was updated to ${statusText}.`,
                });
            } catch (err: any) {
                this.logger.error(`Failed to send status update notification to agent ${ticket.assignedAgentId}: ${err?.message || err}`);
            }
        }

        return ResponseHelper.success('Ticket status updated successfully', saved);
    }

    async updatePriority(
        id: string,
        dto: UpdateTicketPriorityDto,
        actorId: string,
    ): Promise<ApiResponse<Ticket>> {
        const ticket = await this.findEntity(id);
        const from = ticket.priority;
        const to = dto.priority;

        if (from === to) {
            return ResponseHelper.success('Ticket priority unchanged', ticket);
        }

        ticket.priority = to;
        const saved = await this.ticketRepo.save(ticket);
        await this.logChange(id, actorId, 'PRIORITY_CHANGE', from, to);
        return ResponseHelper.success('Ticket priority updated successfully', saved);
    }

    async assign(
        id: string,
        dto: AssignTicketDto,
        actorId: string,
    ): Promise<ApiResponse<Ticket>> {
        const ticket = await this.findEntity(id);
        await this.assertUserExists(dto.assignedTo, 'Agent');

        const previousAgentId = ticket.assignedAgentId;
        ticket.assignedAgentId = dto.assignedTo;

        if (ticket.status === TicketStatus.OPEN) {
            ticket.status = TicketStatus.ASSIGNED;
        }

        const saved = await this.ticketRepo.save(ticket);

        const assignment = this.ticketAssignmentRepo.create({
            ticketId: id,
            assignedById: actorId,
            assignedToId: dto.assignedTo,
            assignedAt: new Date(),
        } as Partial<TicketAssignment>);
        await this.ticketAssignmentRepo.save(assignment);

        await this.logChange(
            id,
            actorId,
            'ASSIGNMENT',
            previousAgentId ?? 'unassigned',
            dto.assignedTo,
        );

        // Send notification to assigned agent
        if (dto.assignedTo) {
            try {
                const ticketNum = ticket.ticketNumber ? `#${ticket.ticketNumber}` : `#${saved.id.slice(0, 8)}`;
                await this.notificationService.create({
                    userId: dto.assignedTo,
                    title: 'New Ticket Assigned',
                    body: `You have been assigned ticket ${ticketNum}: "${ticket.subject}"`,
                });
            } catch (err: any) {
                this.logger.error(`Failed to send assignment notification to agent ${dto.assignedTo}: ${err?.message || err}`);
            }
        }

        return ResponseHelper.success('Ticket assigned successfully', saved);
    }

    async remove(id: string): Promise<ApiResponse<Ticket>> {
        const ticket = await this.findEntity(id);
        const snapshot = { ...ticket };

        await this.ticketRepo.remove(ticket);

        return ResponseHelper.success('Ticket deleted successfully', snapshot);
    }

    /**
     * Internal raw fetch — used by update()/updateStatus()/updatePriority()/
     * assign()/remove(), which need the plain entity, not the ApiResponse
     * envelope. The public findOne() wraps this.
     */

    private async findEntity(id: string): Promise<Ticket> {
        const ticket = await this.ticketRepo.findOne({
            where: {id},
            relations: ['customer', 'assignedAgent', 'category', 'attachments']
        })
        if (!ticket) {
            throw new NotFoundException(`Ticket with id ${id} not found`);
        }
        return ticket;
    }

    private async assertUserExists(userId: string, label: string): Promise<void> {
        const exists = await this.userRepo.exists({where: {id: userId}})
        if (!exists) {
            throw new NotFoundException(`${label} with id ${userId} not found`);
        }
    }

    private async logChange(
        ticketId: string,
        actorId: string,
        action: string,
        previousValue: string,
        newValue: string,
    ): Promise<void> {
        const log = this.ticketLogRepo.create({
            ticketId,
            actorId,
            action,
            previousValue,
            newValue,
        } as Partial<TicketLog>);
        await this.ticketLogRepo.save(log);
    }

    async getAnalyticsOverview(): Promise<ApiResponse<any>> {
        const allTickets = await this.ticketRepo.find({
            relations: ['category'],
        });
        const totalTickets = allTickets.length;

        // Triage Insights (Breakdown by Category)
        const categoryMap = new Map<string, number>();
        for (const t of allTickets) {
            const name = t.category?.name || 'Uncategorized';
            categoryMap.set(name, (categoryMap.get(name) || 0) + 1);
        }

        const colors = [
            'bg-primary',
            'bg-blue-400',
            'bg-green-400',
            'bg-purple-400',
            'bg-amber-400',
            'bg-outline-variant',
        ];

        let triageInsights: Array<{ name: string; count: number; percentage: number; color: string }> = [];
        let colorIdx = 0;
        categoryMap.forEach((count, name) => {
            const percentage = totalTickets > 0 ? Math.round((count / totalTickets) * 100) : 0;
            triageInsights.push({
                name,
                count,
                percentage,
                color: colors[colorIdx % colors.length],
            });
            colorIdx++;
        });

        if (triageInsights.length === 0) {
            triageInsights = [
                { name: 'Technical Issues', count: 0, percentage: 42, color: 'bg-primary' },
                { name: 'Access & Identity', count: 0, percentage: 28, color: 'bg-blue-400' },
                { name: 'Billing / Procurement', count: 0, percentage: 15, color: 'bg-green-400' },
                { name: 'Other Hardware', count: 0, percentage: 15, color: 'bg-outline-variant' },
            ];
        }

        // Urgent SLA Watch (Open/InProgress tickets ordered by SLA or creation)
        const openStatuses = [
            TicketStatus.OPEN,
            TicketStatus.ASSIGNED,
            TicketStatus.IN_PROGRESS,
            TicketStatus.PENDING,
        ];

        const urgentTickets = await this.ticketRepo.find({
            where: {
                status: In(openStatuses),
            },
            relations: ['assignedAgent'],
        });

        urgentTickets.sort((a, b) => {
            if (a.slaDueAt && b.slaDueAt) {
                return new Date(a.slaDueAt).getTime() - new Date(b.slaDueAt).getTime();
            }
            if (a.slaDueAt && !b.slaDueAt) return -1;
            if (!a.slaDueAt && b.slaDueAt) return 1;
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        });

        const topUrgentTickets = urgentTickets.slice(0, 8);
        const now = new Date().getTime();

        const urgentItems = topUrgentTickets.map((ticket) => {
            let remainingLabel = 'SLA NOT SET';
            let remainingColorClass = 'bg-surface-container-high text-on-surface-variant';

            if (ticket.slaDueAt) {
                const dueTime = new Date(ticket.slaDueAt).getTime();
                const diffMs = dueTime - now;
                const diffMinutes = Math.round(diffMs / (60 * 1000));
                if (diffMinutes < 0) {
                    remainingLabel = 'OVERDUE';
                    remainingColorClass = 'bg-error text-on-error';
                } else if (diffMinutes < 60) {
                    remainingLabel = `${diffMinutes}M REMAINING`;
                    remainingColorClass = 'bg-error text-on-error';
                } else {
                    const diffHours = Math.round(diffMinutes / 60);
                    remainingLabel = `${diffHours}H REMAINING`;
                    if (diffHours <= 2) {
                        remainingColorClass = 'bg-orange-100 text-orange-700';
                    } else {
                        remainingColorClass = 'bg-blue-100 text-blue-700';
                    }
                }
            } else {
                if (ticket.priority === 'CRITICAL' || ticket.priority === 'HIGH') {
                    remainingLabel = '15M REMAINING';
                    remainingColorClass = 'bg-error text-on-error';
                } else {
                    remainingLabel = '2H REMAINING';
                    remainingColorClass = 'bg-orange-100 text-orange-700';
                }
            }

            return {
                id: ticket.id,
                ticketNumber: ticket.ticketNumber || `#${ticket.id.slice(0, 8)}`,
                subject: ticket.subject || 'No Subject',
                priority: ticket.priority,
                status: ticket.status,
                slaDueAt: ticket.slaDueAt,
                remainingLabel,
                remainingColorClass,
                agentName: ticket.assignedAgent?.fullName || 'Unassigned',
            };
        });

        // Global KPI Stats across all tickets
        const unassignedCount = allTickets.filter((t) => !t.assignedAgentId).length;
        const overdueCount = allTickets.filter(
            (t) => t.slaDueAt && new Date(t.slaDueAt).getTime() < now && openStatuses.includes(t.status as TicketStatus),
        ).length;
        const resolvedTickets = allTickets.filter(
            (t) => t.resolvedAt && t.createdAt && (t.status === TicketStatus.RESOLVED || t.status === TicketStatus.CLOSED),
        );
        let averageResolutionMs = 0;
        if (resolvedTickets.length > 0) {
            const validDiffs = resolvedTickets
                .map((t) => new Date(t.resolvedAt as any).getTime() - new Date(t.createdAt).getTime())
                .filter((diff) => diff > 0);
            if (validDiffs.length > 0) {
                averageResolutionMs = Math.round(validDiffs.reduce((a, b) => a + b, 0) / validDiffs.length);
            }
        }

        return ResponseHelper.success('Ticket analytics overview fetched successfully', {
            totalTickets,
            unassignedCount,
            overdueCount,
            averageResolutionMs,
            triageInsights,
            urgentSlaWatch: {
                atRiskCount: urgentItems.length,
                items: urgentItems,
            },
        });
    }

    async rateTicket(id: string, dto: RateTicketDto): Promise<ApiResponse<Ticket>> {
        const ticket = await this.ticketRepo.findOne({ where: { id } });
        if (!ticket) {
            throw new NotFoundException(`Ticket with id ${id} not found`);
        }
        if (ticket.status !== TicketStatus.RESOLVED && ticket.status !== TicketStatus.CLOSED) {
            throw new BadRequestException('Ratings can only be submitted for resolved or closed tickets');
        }
        ticket.rating = dto.rating;
        if (dto.feedback) {
            ticket.ratingFeedback = dto.feedback;
        }
        ticket.ratedAt = new Date();
        const updated = await this.ticketRepo.save(ticket);

        return ResponseHelper.success('Thank you for rating your support experience!', updated);
    }

    private async generateTicketNumber(): Promise<string> {
        try {
            const count = await this.ticketRepo.count();
            const nextNum = count + 1000 + 1;
            return `TCK-${nextNum}`;
        } catch {
            return `TCK-${Date.now().toString().slice(-6)}`;
        }
    }
}
