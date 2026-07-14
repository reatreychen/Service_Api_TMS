"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const ticket_entity_1 = require("./entities/ticket.entity");
const ticket_log_entity_1 = require("../ticket-logs/entities/ticket-log.entity");
const ticket_assignment_entity_1 = require("../ticket-assignments/entities/ticket-assignment.entity");
const user_entity_1 = require("../users/entities/user.entity");
const category_module_1 = require("../categories/category.module");
const ticket_controller_1 = require("./ticket.controller");
const ticket_service_1 = require("./ticket.service");
const permission_module_1 = require("../permissions/permission.module");
let TicketsModule = class TicketsModule {
};
exports.TicketsModule = TicketsModule;
exports.TicketsModule = TicketsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([ticket_entity_1.Ticket, ticket_log_entity_1.TicketLog, ticket_assignment_entity_1.TicketAssignment, user_entity_1.User]),
            category_module_1.CategoryModule,
            permission_module_1.PermissionModule,
        ],
        controllers: [ticket_controller_1.TicketsController],
        providers: [ticket_service_1.TicketService],
        exports: [typeorm_1.TypeOrmModule, ticket_service_1.TicketService],
    })
], TicketsModule);
//# sourceMappingURL=ticket.module.js.map