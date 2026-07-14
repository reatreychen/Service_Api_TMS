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
exports.TicketsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const create_ticket_dto_1 = require("./dto/create-ticket.dto");
const update_ticket_dto_1 = require("./dto/update-ticket.dto");
const update_ticket_status_dto_1 = require("./dto/update-ticket-status.dto");
const update_ticket_priority_dto_1 = require("./dto/update-ticket-priority.dto");
const assign_ticket_dto_1 = require("./dto/assign-ticket.dto");
const query_ticket_dto_1 = require("./dto/query-ticket.dto");
const ticket_response_dto_1 = require("./dto/ticket-response.dto");
const Permissions_guard_1 = require("../auth/guards/Permissions.guard");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const ticket_service_1 = require("./ticket.service");
const require_permission_guard_1 = require("../auth/guards/require-permission.guard");
const current_user_decorator_1 = require("../../comon/decorators/current-user.decorator");
let TicketsController = class TicketsController {
    constructor(ticketsService) {
        this.ticketsService = ticketsService;
    }
    create(dto) {
        return this.ticketsService.create(dto);
    }
    findAll(query) {
        return this.ticketsService.findAll(query);
    }
    findOne(id) {
        return this.ticketsService.findOne(id);
    }
    update(id, dto) {
        return this.ticketsService.update(id, dto);
    }
    updateStatus(id, dto, actorId) {
        return this.ticketsService.UpdateStatus(id, dto, actorId);
    }
    updatePriority(id, dto, actorId) {
        return this.ticketsService.updatePriority(id, dto, actorId);
    }
    assign(id, dto, actorId) {
        return this.ticketsService.assign(id, dto, actorId);
    }
    remove(id) {
        return this.ticketsService.remove(id);
    }
};
exports.TicketsController = TicketsController;
__decorate([
    (0, common_1.Post)(),
    (0, require_permission_guard_1.RequirePermissions)('tickets:create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new ticket' }),
    (0, swagger_1.ApiCreatedResponse)({ description: 'Ticket created', type: ticket_response_dto_1.TicketResponseDto }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Customer, agent, or category not found' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_ticket_dto_1.CreateTicketDto]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, require_permission_guard_1.RequirePermissions)('tickets:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List/search tickets (paginated, filterable)' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Paginated list of tickets', type: ticket_response_dto_1.TicketListApiResponseDto }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_ticket_dto_1.QueryTicketDto]),
    __metadata("design:returntype", void 0)
], TicketsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, require_permission_guard_1.RequirePermissions)('tickets:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a ticket by ID' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Ticket UUID' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Ticket found', type: ticket_response_dto_1.TicketResponseDto }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Ticket not found' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, require_permission_guard_1.RequirePermissions)('tickets:update'),
    (0, swagger_1.ApiOperation)({ summary: 'Update ticket fields (subject, description, category, SLA)' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Ticket UUID' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Ticket updated', type: ticket_response_dto_1.TicketResponseDto }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Ticket, agent, or category not found' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_ticket_dto_1.UpdateTicketDto]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "update", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    (0, require_permission_guard_1.RequirePermissions)('tickets:update-status'),
    (0, swagger_1.ApiOperation)({ summary: 'Transition ticket status (enforces the status machine)' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Ticket UUID' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Status updated', type: ticket_response_dto_1.TicketResponseDto }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'Invalid status transition' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Ticket not found' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_ticket_status_dto_1.UpdateTicketStatusDto, String]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Patch)(':id/priority'),
    (0, require_permission_guard_1.RequirePermissions)('tickets:update'),
    (0, swagger_1.ApiOperation)({ summary: 'Change ticket priority' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Ticket UUID' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Priority updated', type: ticket_response_dto_1.TicketResponseDto }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Ticket not found' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_ticket_priority_dto_1.UpdateTicketPriorityDto, String]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "updatePriority", null);
__decorate([
    (0, common_1.Post)(':id/assign'),
    (0, require_permission_guard_1.RequirePermissions)('tickets:assign'),
    (0, swagger_1.ApiOperation)({ summary: 'Assign or reassign an agent to a ticket' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Ticket UUID' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Ticket assigned', type: ticket_response_dto_1.TicketResponseDto }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Ticket or agent not found' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, assign_ticket_dto_1.AssignTicketDto, String]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "assign", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, require_permission_guard_1.RequirePermissions)('tickets:delete'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a ticket' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Ticket UUID' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Ticket deleted', type: ticket_response_dto_1.TicketResponseDto }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Ticket not found' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "remove", null);
exports.TicketsController = TicketsController = __decorate([
    (0, swagger_1.ApiTags)('Tickets'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Missing or invalid access token' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'User lacks the required permission' }),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, Permissions_guard_1.PermissionsGuard),
    (0, common_1.Controller)('tickets'),
    __metadata("design:paramtypes", [ticket_service_1.TicketService])
], TicketsController);
//# sourceMappingURL=ticket.controller.js.map