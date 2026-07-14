"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketLogModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const ticket_log_entity_1 = require("./entities/ticket-log.entity");
const ticket_log_service_1 = require("./ticket-log.service");
const ticket_log_controller_1 = require("./ticket-log.controller");
let TicketLogModule = class TicketLogModule {
};
exports.TicketLogModule = TicketLogModule;
exports.TicketLogModule = TicketLogModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([ticket_log_entity_1.TicketLog])],
        controllers: [ticket_log_controller_1.TicketLogController],
        providers: [ticket_log_service_1.TicketLogService],
        exports: [ticket_log_service_1.TicketLogService],
    })
], TicketLogModule);
//# sourceMappingURL=ticket-log.module.js.map