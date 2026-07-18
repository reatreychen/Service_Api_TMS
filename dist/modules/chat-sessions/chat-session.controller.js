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
exports.ChatSessionController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const chat_session_service_1 = require("./chat-session.service");
const chat_message_service_1 = require("../chat-messages/chat-message.service");
const chat_gateway_1 = require("./chat.gateway");
const create_chat_session_dto_1 = require("./dto/create-chat-session.dto");
const query_chat_session_dto_1 = require("./dto/query-chat-session.dto");
const create_chat_message_dto_1 = require("../chat-messages/dto/create-chat-message.dto");
let ChatSessionController = class ChatSessionController {
    constructor(sessionService, messageService, chatGateway) {
        this.sessionService = sessionService;
        this.messageService = messageService;
        this.chatGateway = chatGateway;
    }
    create(dto) {
        return this.sessionService.create(dto);
    }
    findAll(query) {
        return this.sessionService.findAll(query);
    }
    findOne(id) {
        return this.sessionService.findOne(id);
    }
    endSession(id) {
        return this.sessionService.endSession(id);
    }
    getSessionMessages(id) {
        return this.messageService.findBySessionId(id);
    }
    async sendMessage(id, dto) {
        dto.sessionId = id;
        const response = await this.messageService.create(dto);
        if (response.data) {
            this.chatGateway.broadcastMessage(id, response.data);
        }
        return response;
    }
    remove(id) {
        return this.sessionService.remove(id);
    }
};
exports.ChatSessionController = ChatSessionController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Start a new chat session' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_chat_session_dto_1.CreateChatSessionDto]),
    __metadata("design:returntype", void 0)
], ChatSessionController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List chat sessions (can filter by agentId, customerId, active=true)' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_chat_session_dto_1.QueryChatSessionDto]),
    __metadata("design:returntype", void 0)
], ChatSessionController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get session detail' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ChatSessionController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id/end'),
    (0, swagger_1.ApiOperation)({ summary: 'Close a chat session (sets ended_at)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ChatSessionController.prototype, "endSession", null);
__decorate([
    (0, common_1.Get)(':id/messages'),
    (0, swagger_1.ApiOperation)({ summary: 'Get message history for a session' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ChatSessionController.prototype, "getSessionMessages", null);
__decorate([
    (0, common_1.Post)(':id/messages'),
    (0, swagger_1.ApiOperation)({ summary: 'Send a message in a session (broadcasts via WebSocket)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_chat_message_dto_1.CreateChatMessageDto]),
    __metadata("design:returntype", Promise)
], ChatSessionController.prototype, "sendMessage", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a chat session' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ChatSessionController.prototype, "remove", null);
exports.ChatSessionController = ChatSessionController = __decorate([
    (0, swagger_1.ApiTags)('Chat'),
    (0, common_1.Controller)('chat/sessions'),
    __metadata("design:paramtypes", [chat_session_service_1.ChatSessionService,
        chat_message_service_1.ChatMessageService,
        chat_gateway_1.ChatGateway])
], ChatSessionController);
//# sourceMappingURL=chat-session.controller.js.map