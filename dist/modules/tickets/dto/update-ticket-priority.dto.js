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
exports.UpdateTicketPriorityDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const enum_1 = require("../../../comon/enum");
class UpdateTicketPriorityDto {
}
exports.UpdateTicketPriorityDto = UpdateTicketPriorityDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enum_1.TicketPriority, example: enum_1.TicketPriority.HIGH }),
    (0, class_validator_1.IsEnum)(enum_1.TicketPriority),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], UpdateTicketPriorityDto.prototype, "priority", void 0);
//# sourceMappingURL=update-ticket-priority.dto.js.map