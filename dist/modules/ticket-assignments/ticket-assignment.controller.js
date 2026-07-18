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
exports.TicketAssignmentsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const create_ticket_assignment_dto_1 = require("./dto/create-ticket-assignment.dto");
const query_ticket_assignment_dto_1 = require("./dto/query-ticket-assignment.dto");
const ticket_assignment_entity_1 = require("./entities/ticket-assignment.entity");
const ticket_assignment_service_1 = require("./ticket-assignment.service");
let TicketAssignmentsController = class TicketAssignmentsController {
    constructor(assignmentsService) {
        this.assignmentsService = assignmentsService;
    }
    create(dto) {
        return this.assignmentsService.create(dto);
    }
    findAll(query) {
        return this.assignmentsService.findAll(query);
    }
    findByTicket(ticketId) {
        return this.assignmentsService.findByTicket(ticketId);
    }
    getCurrentAssignment(ticketId) {
        return this.assignmentsService.getCurrentAssignment(ticketId);
    }
    findByAssignedTo(userId) {
        return this.assignmentsService.findByAssignedTo(userId);
    }
    findOne(id) {
        return this.assignmentsService.findOne(id);
    }
    remove(id) {
        return this.assignmentsService.remove(id);
    }
};
exports.TicketAssignmentsController = TicketAssignmentsController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Assign a ticket to a user' }),
    (0, swagger_1.ApiCreatedResponse)({ type: ticket_assignment_entity_1.TicketAssignment }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_ticket_assignment_dto_1.CreateTicketAssignmentDto]),
    __metadata("design:returntype", Promise)
], TicketAssignmentsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List assignments, optionally filtered' }),
    (0, swagger_1.ApiOkResponse)({ type: [ticket_assignment_entity_1.TicketAssignment] }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_ticket_assignment_dto_1.QueryTicketAssignmentDto]),
    __metadata("design:returntype", Promise)
], TicketAssignmentsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('ticket/:ticketId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get full assignment history for a ticket' }),
    (0, swagger_1.ApiOkResponse)({ type: [ticket_assignment_entity_1.TicketAssignment] }),
    __param(0, (0, common_1.Param)('ticketId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketAssignmentsController.prototype, "findByTicket", null);
__decorate([
    (0, common_1.Get)('ticket/:ticketId/current'),
    (0, swagger_1.ApiOperation)({ summary: 'Get the current (most recent) assignee for a ticket' }),
    (0, swagger_1.ApiOkResponse)({ type: ticket_assignment_entity_1.TicketAssignment }),
    __param(0, (0, common_1.Param)('ticketId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketAssignmentsController.prototype, "getCurrentAssignment", null);
__decorate([
    (0, common_1.Get)('user/:userId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all assignments currently held by a user' }),
    (0, swagger_1.ApiOkResponse)({ type: [ticket_assignment_entity_1.TicketAssignment] }),
    __param(0, (0, common_1.Param)('userId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketAssignmentsController.prototype, "findByAssignedTo", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a single assignment record' }),
    (0, swagger_1.ApiOkResponse)({ type: ticket_assignment_entity_1.TicketAssignment }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketAssignmentsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete an assignment record' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketAssignmentsController.prototype, "remove", null);
exports.TicketAssignmentsController = TicketAssignmentsController = __decorate([
    (0, swagger_1.ApiTags)('Ticket-assignments'),
    (0, common_1.Controller)('ticket-assignments'),
    __metadata("design:paramtypes", [ticket_assignment_service_1.TicketAssignmentService])
], TicketAssignmentsController);
//# sourceMappingURL=ticket-assignment.controller.js.map