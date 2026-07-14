"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatMessageModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const chat_message_entity_1 = require("./entities/chat-message.entity");
const chat_message_service_1 = require("./chat-message.service");
const chat_message_controller_1 = require("./chat-message.controller");
let ChatMessageModule = class ChatMessageModule {
};
exports.ChatMessageModule = ChatMessageModule;
exports.ChatMessageModule = ChatMessageModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([chat_message_entity_1.ChatMessage])],
        controllers: [chat_message_controller_1.ChatMessageController],
        providers: [chat_message_service_1.ChatMessageService],
        exports: [chat_message_service_1.ChatMessageService],
    })
], ChatMessageModule);
//# sourceMappingURL=chat-message.module.js.map