"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const ticket_entity_1 = require("./entities/ticket.entity");
const enum_1 = require("../../comon/enum");
const ticket_log_entity_1 = require("../ticket-logs/entities/ticket-log.entity");
const ticket_assignment_entity_1 = require("../ticket-assignments/entities/ticket-assignment.entity");
const user_entity_1 = require("../users/entities/user.entity");
const category_service_1 = require("../categories/category.service");
const response_helper_1 = require("../../comon/helpers/response.helper");
const ALLOWED_TRANSITIONS = {
    [enum_1.TicketStatus.OPEN]: [enum_1.TicketStatus.ASSIGNED],
    [enum_1.TicketStatus.ASSIGNED]: [enum_1.TicketStatus.IN_PROGRESS, enum_1.TicketStatus.OPEN],
    [enum_1.TicketStatus.IN_PROGRESS]: [enum_1.TicketStatus.PENDING, enum_1.TicketStatus.RESOLVED],
    [enum_1.TicketStatus.PENDING]: [enum_1.TicketStatus.IN_PROGRESS],
    [enum_1.TicketStatus.RESOLVED]: [enum_1.TicketStatus.CLOSED, enum_1.TicketStatus.IN_PROGRESS],
    [enum_1.TicketStatus.CLOSED]: [],
};
let TicketService = class TicketService {
    constructor(ticketRepo, ticketLogRepo, ticketAssignmentRepo, userRepo, categoriesService) {
        this.ticketRepo = ticketRepo;
        this.ticketLogRepo = ticketLogRepo;
        this.ticketAssignmentRepo = ticketAssignmentRepo;
        this.userRepo = userRepo;
        this.categoriesService = categoriesService;
    }
    async create(dto) {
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
            status: dto.assignedAgentId ? enum_1.TicketStatus.ASSIGNED : enum_1.TicketStatus.OPEN,
        });
        const saved = await this.ticketRepo.save(ticket);
        return response_helper_1.ResponseHelper.success('Ticket created successfully', saved);
    }
    async findAll(query) {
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
            qb.andWhere('ticket.status = :status', { status: query.status });
        }
        if (query.priority) {
            qb.andWhere('ticket.priority = :priority', { priority: query.priority });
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
            qb.andWhere('(ticket.subject ILIKE :q OR ticket.description ILIKE :q OR ticket.ticketNumber ILIKE :q)', { q: `%${query.q}%` });
        }
        const [data, total] = await qb.getManyAndCount();
        return response_helper_1.ResponseHelper.success('Tickets fetched successfully', {
            data,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    }
    async findOne(id) {
        const ticket = await this.findEntity(id);
        return response_helper_1.ResponseHelper.success('Ticket fetched successfully', ticket);
    }
    async update(id, dto) {
        const ticket = await this.findEntity(id);
        if (dto.categoryId) {
            await this.categoriesService.assertExists(dto.categoryId);
        }
        if (dto.assignedAgentId) {
            await this.assertUserExists(dto.assignedAgentId, 'Agent');
        }
        Object.assign(ticket, dto);
        const saved = await this.ticketRepo.save(ticket);
        return response_helper_1.ResponseHelper.success('Ticket updated successfully', saved);
    }
    async UpdateStatus(id, dto, actorId) {
        const ticket = await this.findEntity(id);
        const from = ticket.status;
        const to = dto.status;
        if (from == to) {
            return response_helper_1.ResponseHelper.success('Ticket status unchanged', ticket);
        }
        const allowedNext = ALLOWED_TRANSITIONS[from] ?? [];
        if (!allowedNext.includes(to)) {
            throw new common_1.BadRequestException(`Cannot transition ticket status from "${from}" to "${to}"`);
        }
        ticket.status = to;
        const now = new Date();
        if (to === enum_1.TicketStatus.IN_PROGRESS && !ticket.firstResponseAt) {
            ticket.firstResponseAt = now;
        }
        if (to === enum_1.TicketStatus.RESOLVED) {
            ticket.resolvedAt = now;
        }
        if (to === enum_1.TicketStatus.CLOSED) {
            ticket.closedAt = now;
        }
        const saved = await this.ticketRepo.save(ticket);
        await this.logChange(id, actorId, 'STATUS_CHANGE', from, to);
        return response_helper_1.ResponseHelper.success('Ticket status updated successfully', saved);
    }
    async updatePriority(id, dto, actorId) {
        const ticket = await this.findEntity(id);
        const from = ticket.priority;
        const to = dto.priority;
        if (from === to) {
            return response_helper_1.ResponseHelper.success('Ticket priority unchanged', ticket);
        }
        ticket.priority = to;
        const saved = await this.ticketRepo.save(ticket);
        await this.logChange(id, actorId, 'PRIORITY_CHANGE', from, to);
        return response_helper_1.ResponseHelper.success('Ticket priority updated successfully', saved);
    }
    async assign(id, dto, actorId) {
        const ticket = await this.findEntity(id);
        await this.assertUserExists(dto.assignedTo, 'Agent');
        const previousAgentId = ticket.assignedAgentId;
        ticket.assignedAgentId = dto.assignedTo;
        if (ticket.status === enum_1.TicketStatus.OPEN) {
            ticket.status = enum_1.TicketStatus.ASSIGNED;
        }
        const saved = await this.ticketRepo.save(ticket);
        const assignment = this.ticketAssignmentRepo.create({
            ticketId: id,
            assignedById: actorId,
            assignedToId: dto.assignedTo,
            assignedAt: new Date(),
        });
        await this.ticketAssignmentRepo.save(assignment);
        await this.logChange(id, actorId, 'ASSIGNMENT', previousAgentId ?? 'unassigned', dto.assignedTo);
        return response_helper_1.ResponseHelper.success('Ticket assigned successfully', saved);
    }
    async remove(id) {
        const ticket = await this.findEntity(id);
        const snapshot = { ...ticket };
        await this.ticketRepo.remove(ticket);
        return response_helper_1.ResponseHelper.success('Ticket deleted successfully', snapshot);
    }
    async findEntity(id) {
        const ticket = await this.ticketRepo.findOne({
            where: { id },
            relations: ['customer', 'assignedAgent', 'category']
        });
        if (!ticket) {
            throw new common_1.NotFoundException(`Ticket with id ${id} not found`);
        }
        return ticket;
    }
    async assertUserExists(userId, label) {
        const exists = await this.userRepo.exists({ where: { id: userId } });
        if (!exists) {
            throw new common_1.NotFoundException(`${label} with id ${userId} not found`);
        }
    }
    async logChange(ticketId, actorId, action, previousValue, newValue) {
        const log = this.ticketLogRepo.create({
            ticketId,
            actorId,
            action,
            previousValue,
            newValue,
        });
        await this.ticketLogRepo.save(log);
    }
    async generateTicketNumber() {
        const count = await this.ticketRepo.count();
        const next = count + 1;
        return `TCK-${String(next).padStart(5, '0')}`;
    }
};
exports.TicketService = TicketService;
exports.TicketService = TicketService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ticket_entity_1.Ticket)),
    __param(1, (0, typeorm_1.InjectRepository)(ticket_log_entity_1.TicketLog)),
    __param(2, (0, typeorm_1.InjectRepository)(ticket_assignment_entity_1.TicketAssignment)),
    __param(3, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        category_service_1.CategoriesService])
], TicketService);
//# sourceMappingURL=ticket.service.js.map