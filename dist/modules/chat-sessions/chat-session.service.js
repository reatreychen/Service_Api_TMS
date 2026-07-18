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
exports.ChatSessionService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const chat_session_entity_1 = require("./entities/chat-session.entity");
const response_helper_1 = require("../../comon/helpers/response.helper");
let ChatSessionService = class ChatSessionService {
    constructor(repo) {
        this.repo = repo;
    }
    async create(dto) {
        const entity = this.repo.create(dto);
        const saved = await this.repo.save(entity);
        return response_helper_1.ResponseHelper.success('Chat session created successfully', saved);
    }
    async findAll(query) {
        const where = {};
        if (query.agentId)
            where.agentId = query.agentId;
        if (query.customerId)
            where.customerId = query.customerId;
        if (query.active)
            where.endedAt = (0, typeorm_2.IsNull)();
        const sessions = await this.repo.find({
            where,
            relations: ['customer', 'agent'],
            order: { startedAt: 'DESC' },
        });
        return response_helper_1.ResponseHelper.success('Sessions fetched successfully', sessions);
    }
    async findOne(id) {
        const entity = await this.repo.findOne({
            where: { id },
            relations: ['customer', 'agent'],
        });
        if (!entity) {
            throw new common_1.NotFoundException(`ChatSession with id ${id} not found`);
        }
        return response_helper_1.ResponseHelper.success('Session fetched successfully', entity);
    }
    async update(id, dto) {
        const res = await this.findOne(id);
        const entity = res.data;
        Object.assign(entity, dto);
        const updated = await this.repo.save(entity);
        return response_helper_1.ResponseHelper.success('Session updated successfully', updated);
    }
    async endSession(id) {
        const res = await this.findOne(id);
        const entity = res.data;
        if (!entity.endedAt) {
            entity.endedAt = new Date();
            await this.repo.save(entity);
        }
        return response_helper_1.ResponseHelper.success('Session ended successfully', entity);
    }
    async remove(id) {
        const res = await this.findOne(id);
        const entity = res.data;
        await this.repo.remove(entity);
    }
};
exports.ChatSessionService = ChatSessionService;
exports.ChatSessionService = ChatSessionService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(chat_session_entity_1.ChatSession)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ChatSessionService);
//# sourceMappingURL=chat-session.service.js.map