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
exports.TicketLogController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const ticket_log_service_1 = require("./ticket-log.service");
const create_ticket_log_dto_1 = require("./dto/create-ticket-log.dto");
const query_ticket_log_dto_1 = require("./dto/query-ticket-log.dto");
const ticket_log_entity_1 = require("./entities/ticket-log.entity");
let TicketLogController = class TicketLogController {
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
};
exports.TicketLogController = TicketLogController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Record an audit log entry for a ticket' }),
    (0, swagger_1.ApiCreatedResponse)({ type: ticket_log_entity_1.TicketLog }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_ticket_log_dto_1.CreateTicketLogDto]),
    __metadata("design:returntype", Promise)
], TicketLogController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List all ticket logs, optionally filtered by ticketId, actorId, or action' }),
    (0, swagger_1.ApiOkResponse)({ type: [ticket_log_entity_1.TicketLog] }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_ticket_log_dto_1.QueryTicketLogDto]),
    __metadata("design:returntype", Promise)
], TicketLogController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('ticket/:ticketId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get full chronological audit trail for a specific ticket' }),
    (0, swagger_1.ApiOkResponse)({ type: [ticket_log_entity_1.TicketLog] }),
    __param(0, (0, common_1.Param)('ticketId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketLogController.prototype, "findByTicket", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a single ticket log entry by ID' }),
    (0, swagger_1.ApiOkResponse)({ type: ticket_log_entity_1.TicketLog }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketLogController.prototype, "findOne", null);
exports.TicketLogController = TicketLogController = __decorate([
    (0, swagger_1.ApiTags)('Ticket-logs'),
    (0, common_1.Controller)('ticket-logs'),
    __metadata("design:paramtypes", [ticket_log_service_1.TicketLogService])
], TicketLogController);
//# sourceMappingURL=ticket-log.controller.js.map