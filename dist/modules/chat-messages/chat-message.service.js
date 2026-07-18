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
exports.ChatMessageService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const chat_message_entity_1 = require("./entities/chat-message.entity");
const response_helper_1 = require("../../comon/helpers/response.helper");
let ChatMessageService = class ChatMessageService {
    constructor(repo) {
        this.repo = repo;
    }
    async create(dto) {
        const entity = this.repo.create(dto);
        const saved = await this.repo.save(entity);
        return response_helper_1.ResponseHelper.success('Message created successfully', saved);
    }
    async findBySessionId(sessionId) {
        const messages = await this.repo.find({
            where: { sessionId },
            relations: ['sender'],
            order: { createdAt: 'ASC' },
        });
        return response_helper_1.ResponseHelper.success('Messages fetched successfully', messages);
    }
    async findAll() {
        const messages = await this.repo.find();
        return response_helper_1.ResponseHelper.success('Messages fetched successfully', messages);
    }
    async findOne(id) {
        const entity = await this.repo.findOne({ where: { id }, relations: ['sender'] });
        if (!entity) {
            throw new common_1.NotFoundException(`ChatMessage with id ${id} not found`);
        }
        return response_helper_1.ResponseHelper.success('Message fetched successfully', entity);
    }
    async update(id, dto) {
        const res = await this.findOne(id);
        const entity = res.data;
        Object.assign(entity, dto);
        const updated = await this.repo.save(entity);
        return response_helper_1.ResponseHelper.success('Message updated successfully', updated);
    }
    async remove(id) {
        const res = await this.findOne(id);
        const entity = res.data;
        await this.repo.remove(entity);
    }
};
exports.ChatMessageService = ChatMessageService;
exports.ChatMessageService = ChatMessageService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(chat_message_entity_1.ChatMessage)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ChatMessageService);
//# sourceMappingURL=chat-message.service.js.map