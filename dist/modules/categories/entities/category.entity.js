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
exports.Category = void 0;
const typeorm_1 = require("typeorm");
const swagger_1 = require("@nestjs/swagger");
const department_entity_1 = require("../../departments/entities/department.entity");
const ticket_entity_1 = require("../../tickets/entities/ticket.entity");
let Category = class Category {
};
exports.Category = Category;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'b3f1c9a0-2e34-4d3f-9b0a-1234567890ab' }),
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Category.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Billing Issues' }),
    (0, typeorm_1.Column)({ type: 'varchar' }),
    __metadata("design:type", String)
], Category.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'b3f1c9a0-2e34-4d3f-9b0a-1234567890ab' }),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'department_id' }),
    __metadata("design:type", String)
], Category.prototype, "department_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => department_entity_1.Department }),
    (0, typeorm_1.ManyToOne)(() => department_entity_1.Department, (department) => department.categories, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'department_id' }),
    __metadata("design:type", department_entity_1.Department)
], Category.prototype, "department", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => ticket_entity_1.Ticket, isArray: true, required: false }),
    (0, typeorm_1.OneToMany)(() => ticket_entity_1.Ticket, (ticket) => ticket.category),
    __metadata("design:type", Array)
], Category.prototype, "tickets", void 0);
exports.Category = Category = __decorate([
    (0, typeorm_1.Entity)('categories')
], Category);
//# sourceMappingURL=category.entity.js.map