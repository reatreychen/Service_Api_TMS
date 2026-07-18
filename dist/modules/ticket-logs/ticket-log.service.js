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
var TicketLogService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketLogService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const ticket_log_entity_1 = require("./entities/ticket-log.entity");
const response_helper_1 = require("../../comon/helpers/response.helper");
let TicketLogService = TicketLogService_1 = class TicketLogService {
    constructor(repo) {
        this.repo = repo;
        this.logger = new common_1.Logger(TicketLogService_1.name);
    }
    async create(dto) {
        const entity = this.repo.create(dto);
        try {
            const saved = await this.repo.save(entity);
            return response_helper_1.ResponseHelper.success('Ticket log recorded successfully', saved);
        }
        catch (error) {
            this.logger.error(`Failed to record ticket log: ${error.message}`);
            throw new common_1.BadRequestException('Could not record ticket log');
        }
    }
    async findAll(query) {
        const qb = this.repo.createQueryBuilder('log')
            .leftJoinAndSelect('log.actor', 'actor')
            .orderBy('log.createdAt', 'ASC');
        if (query.ticketId) {
            qb.andWhere('log.ticketId = :ticketId', { ticketId: query.ticketId });
        }
        if (query.actorId) {
            qb.andWhere('log.actorId = :actorId', { actorId: query.actorId });
        }
        if (query.action) {
            qb.andWhere('log.action = :action', { action: query.action });
        }
        const [data, total] = await qb.getManyAndCount();
        return response_helper_1.ResponseHelper.success('Ticket logs fetched successfully', {
            data,
            meta: { total },
        });
    }
    async findByTicket(ticketId) {
        const logs = await this.repo.find({
            where: { ticketId },
            relations: ['actor'],
            order: { createdAt: 'ASC' },
        });
        return response_helper_1.ResponseHelper.success('Ticket audit trail fetched successfully', logs);
    }
    async findOne(id) {
        const entity = await this.repo.findOne({
            where: { id },
            relations: ['actor', 'ticket'],
        });
        if (!entity) {
            throw new common_1.NotFoundException(`Ticket log ${id} not found`);
        }
        return response_helper_1.ResponseHelper.success('Ticket log fetched successfully', entity);
    }
};
exports.TicketLogService = TicketLogService;
exports.TicketLogService = TicketLogService = TicketLogService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ticket_log_entity_1.TicketLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TicketLogService);
//# sourceMappingURL=ticket-log.service.js.map