import {BadRequestException, Injectable, NotFoundException} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';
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

interface PaginatedTickets {
    data: Ticket[];
    meta: Record<string, number>;
}

/**
 * Allowed status transitions. Any transition not listed here is rejected
 * with a 400, so the ticket lifecycle can't be jumped around arbitrarily.
 */
const ALLOWED_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
    [TicketStatus.OPEN]: [TicketStatus.ASSIGNED],
    [TicketStatus.ASSIGNED]: [TicketStatus.IN_PROGRESS, TicketStatus.OPEN],
    [TicketStatus.IN_PROGRESS]: [TicketStatus.PENDING, TicketStatus.RESOLVED],
    [TicketStatus.PENDING]: [TicketStatus.IN_PROGRESS],
    [TicketStatus.RESOLVED]: [TicketStatus.CLOSED, TicketStatus.IN_PROGRESS],
    [TicketStatus.CLOSED]: [],
};

@Injectable()
export class TicketService {
    constructor(
        @InjectRepository(Ticket)
        private readonly ticketRepo: Repository<Ticket>,
        @InjectRepository(TicketLog)
        private readonly ticketLogRepo: Repository<TicketLog>,
        @InjectRepository(TicketAssignment)
        private readonly ticketAssignmentRepo: Repository<TicketAssignment>,
        @InjectRepository(User)
        private readonly userRepo: Repository<User>,
        private readonly categoriesService: CategoriesService
    ) {
    }

    async create(dto: CreateTicketDto): Promise<ApiResponse<Ticket>> {
        await this.assertUserExists(dto.customerId, 'Customer');

        if (dto.assignedAgentId) {
            await this.assertUserExists(dto.assignedAgentId, 'Agent');
        }

        if (dto.categoryId) {
            await this.categoriesService.assertExists(dto.categoryId);
        }

        const ticket = this.ticketRepo.create({
            ...dto,
            ticketNumber: await this.generateTicketNumber(),
            status: dto.assignedAgentId ? TicketStatus.ASSIGNED : TicketStatus.OPEN,
        })

        const saved = await this.ticketRepo.save(ticket);
        return ResponseHelper.success('Ticket created successfully', saved);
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
        actorId: string
    ): Promise<ApiResponse<Ticket>> {
        const ticket = await this.findEntity(id);
        const from = ticket.status;
        const to = dto.status;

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
            relations: ['customer', 'assignedAgent', 'category']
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

    /**
     * Generates ticket numbers like "TCK-00123". Count-based, so it's not
     * airtight under heavy concurrent writes (two requests could in theory
     * read the same count before either saves) — fine for moderate traffic,
     * but swap for a DB sequence if tickets are created in high volume.
     */

    private async generateTicketNumber(): Promise<string> {
        const count = await this.ticketRepo.count();
        const next = count + 1;
        return `TCK-${String(next).padStart(5, '0')}`;
    }
}
