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
var TicketCommentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketCommentService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const ticket_comment_entity_1 = require("./entities/ticket-comment.entity");
const response_helper_1 = require("../../comon/helpers/response.helper");
let TicketCommentService = TicketCommentService_1 = class TicketCommentService {
    constructor(repo) {
        this.repo = repo;
        this.logger = new common_1.Logger(TicketCommentService_1.name);
    }
    async create(dto) {
        const entity = this.repo.create(dto);
        try {
            const saved = await this.repo.save(entity);
            return response_helper_1.ResponseHelper.success('Ticket comment created successfully', saved);
        }
        catch (error) {
            this.logger.error(`Failed to create ticket comment: ${error.message}`);
            throw new common_1.BadRequestException('Could not create ticket comment');
        }
    }
    async findAll(query) {
        const qb = this.repo.createQueryBuilder('comment')
            .leftJoinAndSelect('comment.user', 'user')
            .orderBy('comment.createdAt', 'ASC');
        if (query.ticketId) {
            qb.andWhere('comment.ticketId = :ticketId', { ticketId: query.ticketId });
        }
        if (query.userId) {
            qb.andWhere('comment.userId = :userId', { userId: query.userId });
        }
        const [data, total] = await qb.getManyAndCount();
        return response_helper_1.ResponseHelper.success('Ticket comments fetched successfully', {
            data,
            meta: { total },
        });
    }
    async findByTicket(ticketId) {
        const comments = await this.repo.find({
            where: { ticketId },
            relations: ['user'],
            order: { createdAt: 'ASC' },
        });
        return response_helper_1.ResponseHelper.success('Ticket comments fetched successfully', comments);
    }
    async findOne(id) {
        const entity = await this.repo.findOne({
            where: { id },
            relations: ['user'],
        });
        if (!entity) {
            throw new common_1.NotFoundException(`Ticket comment ${id} not found`);
        }
        return response_helper_1.ResponseHelper.success('Ticket comment fetched successfully', entity);
    }
    async update(id, dto) {
        const entityResponse = await this.findOne(id);
        const entity = entityResponse.data;
        Object.assign(entity, dto);
        try {
            const saved = await this.repo.save(entity);
            return response_helper_1.ResponseHelper.success('Ticket comment updated successfully', saved);
        }
        catch (error) {
            this.logger.error(`Failed to update ticket comment: ${error.message}`);
            throw new common_1.BadRequestException('Could not update ticket comment');
        }
    }
    async remove(id) {
        const result = await this.repo.delete(id);
        if (result.affected === 0) {
            throw new common_1.NotFoundException(`Ticket comment ${id} not found`);
        }
    }
};
exports.TicketCommentService = TicketCommentService;
exports.TicketCommentService = TicketCommentService = TicketCommentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ticket_comment_entity_1.TicketComment)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TicketCommentService);
//# sourceMappingURL=ticket-comment.service.js.map