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
exports.TicketCommentController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const ticket_comment_service_1 = require("./ticket-comment.service");
const create_ticket_comment_dto_1 = require("./dto/create-ticket-comment.dto");
const update_ticket_comment_dto_1 = require("./dto/update-ticket-comment.dto");
const query_ticket_comment_dto_1 = require("./dto/query-ticket-comment.dto");
const ticket_comment_entity_1 = require("./entities/ticket-comment.entity");
let TicketCommentController = class TicketCommentController {
    constructor(service) {
        this.service = service;
    }
    create(dto) {
        return this.service.create(dto);
    }
    findAll(query) {
        return this.service.findAll(query);
    }
    findByTicket(ticketId) {
        return this.service.findByTicket(ticketId);
    }
    findOne(id) {
        return this.service.findOne(id);
    }
    update(id, dto) {
        return this.service.update(id, dto);
    }
    remove(id) {
        return this.service.remove(id);
    }
};
exports.TicketCommentController = TicketCommentController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new ticket comment' }),
    (0, swagger_1.ApiCreatedResponse)({ type: ticket_comment_entity_1.TicketComment }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_ticket_comment_dto_1.CreateTicketCommentDto]),
    __metadata("design:returntype", Promise)
], TicketCommentController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List all ticket comments, optionally filtered' }),
    (0, swagger_1.ApiOkResponse)({ type: [ticket_comment_entity_1.TicketComment] }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_ticket_comment_dto_1.QueryTicketCommentDto]),
    __metadata("design:returntype", Promise)
], TicketCommentController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('ticket/:ticketId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all comments for a specific ticket' }),
    (0, swagger_1.ApiOkResponse)({ type: [ticket_comment_entity_1.TicketComment] }),
    __param(0, (0, common_1.Param)('ticketId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketCommentController.prototype, "findByTicket", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a single ticket comment by ID' }),
    (0, swagger_1.ApiOkResponse)({ type: ticket_comment_entity_1.TicketComment }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketCommentController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update a ticket comment' }),
    (0, swagger_1.ApiOkResponse)({ type: ticket_comment_entity_1.TicketComment }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_ticket_comment_dto_1.UpdateTicketCommentDto]),
    __metadata("design:returntype", Promise)
], TicketCommentController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a ticket comment' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketCommentController.prototype, "remove", null);
exports.TicketCommentController = TicketCommentController = __decorate([
    (0, swagger_1.ApiTags)('Ticket-comments'),
    (0, common_1.Controller)('ticket-comments'),
    __metadata("design:paramtypes", [ticket_comment_service_1.TicketCommentService])
], TicketCommentController);
//# sourceMappingURL=ticket-comment.controller.js.map