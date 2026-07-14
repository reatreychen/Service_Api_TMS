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
var TicketAssignmentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketAssignmentService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const ticket_assignment_entity_1 = require("./entities/ticket-assignment.entity");
const response_helper_1 = require("../../comon/helpers/response.helper");
let TicketAssignmentService = TicketAssignmentService_1 = class TicketAssignmentService {
    constructor(repo) {
        this.repo = repo;
        this.logger = new common_1.Logger(TicketAssignmentService_1.name);
    }
    async create(dto) {
        if (dto.assignedById === dto.assignedToId) {
            this.logger.debug(`User ${dto.assignedById} is self-assigning ticket ${dto.ticketId}`);
        }
        const assignment = this.repo.create({
            ticketId: dto.ticketId,
            assignedById: dto.assignedById,
            assignedToId: dto.assignedToId,
        });
        try {
            const saved = await this.repo.save(assignment);
            return response_helper_1.ResponseHelper.success('Ticket created successfully', saved);
        }
        catch (error) {
            this.logger.error(`Failed to create ticket assignment: ${error.message}`);
            throw new common_1.BadRequestException('Could not create ticket assignment');
        }
    }
    async findAll(query) {
        const qb = this.repo
            .createQueryBuilder('assignment')
            .leftJoinAndSelect('assignment.ticket', 'ticket')
            .leftJoinAndSelect('assignment.assignedBy', 'assignedBy')
            .leftJoinAndSelect('assignment.assignedTo', 'assignedTo')
            .orderBy('assignment.assignedAt', 'DESC');
        if (query.ticketId) {
            qb.andWhere('assignment.ticketId = :ticketId', { ticketId: query.ticketId });
        }
        if (query.assignedToId) {
            qb.andWhere('assignment.assignedToId = :assignedToId', {
                assignedToId: query.assignedToId,
            });
        }
        if (query.assignedById) {
            qb.andWhere('assignment.assignedById = :assignedById', {
                assignedById: query.assignedById,
            });
        }
        const [data, total] = await qb.getManyAndCount();
        return response_helper_1.ResponseHelper.success('Ticket assignments fetched successfully', {
            data,
            meta: { total },
        });
    }
    async findOne(id) {
        const assignment = await this.repo.findOne({
            where: { id },
            relations: ['ticket', 'assignedBy', 'assignedTo'],
        });
        if (!assignment) {
            throw new common_1.NotFoundException(`Ticket assignment ${id} not found`);
        }
        return response_helper_1.ResponseHelper.success('Ticket assignment fetched successfully', assignment);
    }
    async findByTicket(ticketId) {
        return this.repo.find({
            where: { ticketId },
            relations: ['assignedBy', 'assignedTo'],
            order: { assignedAt: 'DESC' },
        });
    }
    async findByAssignedTo(userId) {
        return this.repo.find({
            where: { assignedToId: userId },
            relations: ['ticket', 'assignedBy'],
            order: { assignedAt: 'DESC' },
        });
    }
    async getCurrentAssignment(ticketId) {
        return this.repo.findOne({
            where: { ticketId },
            relations: ['assignedBy', 'assignedTo'],
            order: { assignedAt: 'DESC' },
        });
    }
    async remove(id) {
        const result = await this.repo.delete(id);
        if (result.affected === 0) {
            throw new common_1.NotFoundException(`Ticket assignment ${id} not found`);
        }
    }
    async update(id, dto) {
    }
};
exports.TicketAssignmentService = TicketAssignmentService;
exports.TicketAssignmentService = TicketAssignmentService = TicketAssignmentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ticket_assignment_entity_1.TicketAssignment)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TicketAssignmentService);
//# sourceMappingURL=ticket-assignment.service.js.map