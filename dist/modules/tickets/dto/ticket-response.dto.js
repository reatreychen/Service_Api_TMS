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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketListApiResponseDto = exports.TicketResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const ticket_entity_1 = require("../entities/ticket.entity");
const ticket_list_dto_1 = require("./ticket-list.dto");
class TicketResponseDto {
}
exports.TicketResponseDto = TicketResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    __metadata("design:type", Boolean)
], TicketResponseDto.prototype, "success", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Ticket created successfully' }),
    __metadata("design:type", String)
], TicketResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => ticket_entity_1.Ticket }),
    __metadata("design:type", ticket_entity_1.Ticket)
], TicketResponseDto.prototype, "data", void 0);
class TicketListApiResponseDto {
}
exports.TicketListApiResponseDto = TicketListApiResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    __metadata("design:type", Boolean)
], TicketListApiResponseDto.prototype, "success", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Tickets fetched successfully' }),
    __metadata("design:type", String)
], TicketListApiResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => ticket_list_dto_1.TicketListDto }),
    __metadata("design:type", ticket_list_dto_1.TicketListDto)
], TicketListApiResponseDto.prototype, "data", void 0);
//# sourceMappingURL=ticket-response.dto.js.map