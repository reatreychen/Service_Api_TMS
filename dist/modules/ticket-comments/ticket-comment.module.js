"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketCommentModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const ticket_comment_entity_1 = require("./entities/ticket-comment.entity");
const ticket_comment_service_1 = require("./ticket-comment.service");
const ticket_comment_controller_1 = require("./ticket-comment.controller");
let TicketCommentModule = class TicketCommentModule {
};
exports.TicketCommentModule = TicketCommentModule;
exports.TicketCommentModule = TicketCommentModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([ticket_comment_entity_1.TicketComment])],
        controllers: [ticket_comment_controller_1.TicketCommentController],
        providers: [ticket_comment_service_1.TicketCommentService],
        exports: [ticket_comment_service_1.TicketCommentService],
    })
], TicketCommentModule);
//# sourceMappingURL=ticket-comment.module.js.map