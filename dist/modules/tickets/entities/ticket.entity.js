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
exports.Ticket = void 0;
const swagger_1 = require("@nestjs/swagger");
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
const category_entity_1 = require("../../categories/entities/category.entity");
const ticket_comment_entity_1 = require("../../ticket-comments/entities/ticket-comment.entity");
const ticket_log_entity_1 = require("../../ticket-logs/entities/ticket-log.entity");
const ticket_assignment_entity_1 = require("../../ticket-assignments/entities/ticket-assignment.entity");
const ticket_attachment_entity_1 = require("../../ticket-attachments/entities/ticket-attachment.entity");
const enum_1 = require("../../../comon/enum");
let Ticket = class Ticket {
};
exports.Ticket = Ticket;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Ticket.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ name: 'ticket_number', unique: true }),
    __metadata("design:type", String)
], Ticket.prototype, "ticketNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ name: 'customer_id' }),
    __metadata("design:type", String)
], Ticket.prototype, "customerId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => user_entity_1.User, required: false }),
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.ticketsCreated, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'customer_id' }),
    __metadata("design:type", user_entity_1.User)
], Ticket.prototype, "customer", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, typeorm_1.Column)({ name: 'assigned_agent_id', nullable: true }),
    __metadata("design:type", String)
], Ticket.prototype, "assignedAgentId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => user_entity_1.User, required: false }),
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.ticketsAssigned, {
        nullable: true,
        onDelete: 'SET NULL',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'assigned_agent_id' }),
    __metadata("design:type", user_entity_1.User)
], Ticket.prototype, "assignedAgent", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, typeorm_1.Column)({ name: 'category_id', nullable: true }),
    __metadata("design:type", String)
], Ticket.prototype, "categoryId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => category_entity_1.Category, required: false }),
    (0, typeorm_1.ManyToOne)(() => category_entity_1.Category, (category) => category.tickets, {
        nullable: true,
        onDelete: 'SET NULL',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'category_id' }),
    __metadata("design:type", category_entity_1.Category)
], Ticket.prototype, "category", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enum_1.TicketPriority }),
    (0, typeorm_1.Column)({ type: 'enum', enum: enum_1.TicketPriority }),
    __metadata("design:type", String)
], Ticket.prototype, "priority", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enum_1.TicketStatus }),
    (0, typeorm_1.Column)({ type: 'enum', enum: enum_1.TicketStatus, default: enum_1.TicketStatus.OPEN }),
    __metadata("design:type", String)
], Ticket.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Ticket.prototype, "subject", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Ticket.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, typeorm_1.Column)({ name: 'sla_due_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Ticket.prototype, "slaDueAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, typeorm_1.Column)({ name: 'first_response_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Ticket.prototype, "firstResponseAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, typeorm_1.Column)({ name: 'resolved_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Ticket.prototype, "resolvedAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, typeorm_1.Column)({ name: 'closed_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Ticket.prototype, "closedAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => ticket_comment_entity_1.TicketComment, (comment) => comment.ticket),
    __metadata("design:type", Array)
], Ticket.prototype, "comments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => ticket_log_entity_1.TicketLog, (log) => log.ticket),
    __metadata("design:type", Array)
], Ticket.prototype, "logs", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => ticket_assignment_entity_1.TicketAssignment, (assignment) => assignment.ticket),
    __metadata("design:type", Array)
], Ticket.prototype, "assignments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => ticket_attachment_entity_1.TicketAttachment, (attachment) => attachment.ticket),
    __metadata("design:type", Array)
], Ticket.prototype, "attachments", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Ticket.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Ticket.prototype, "updatedAt", void 0);
exports.Ticket = Ticket = __decorate([
    (0, typeorm_1.Entity)('tickets')
], Ticket);
//# sourceMappingURL=ticket.entity.js.map