"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_config_1 = require("./config/typeorm.config");
const auth_module_1 = require("./modules/auth/auth.module");
const user_module_1 = require("./modules/users/user.module");
const role_module_1 = require("./modules/roles/role.module");
const permission_module_1 = require("./modules/permissions/permission.module");
const department_module_1 = require("./modules/departments/department.module");
const category_module_1 = require("./modules/categories/category.module");
const ticket_module_1 = require("./modules/tickets/ticket.module");
const ticket_assignment_module_1 = require("./modules/ticket-assignments/ticket-assignment.module");
const ticket_comment_module_1 = require("./modules/ticket-comments/ticket-comment.module");
const ticket_log_module_1 = require("./modules/ticket-logs/ticket-log.module");
const ticket_attachment_module_1 = require("./modules/ticket-attachments/ticket-attachment.module");
const cloudinary_module_1 = require("./cloudinary/cloudinary.module");
const chat_session_module_1 = require("./modules/chat-sessions/chat-session.module");
const chat_message_module_1 = require("./modules/chat-messages/chat-message.module");
const notification_module_1 = require("./modules/notifications/notification.module");
const knowledge_base_article_module_1 = require("./modules/knowledge-base-articles/knowledge-base-article.module");
const report_module_1 = require("./modules/reports/report.module");
const audit_log_module_1 = require("./modules/audit-logs/audit-log.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            typeorm_1.TypeOrmModule.forRootAsync({ useFactory: typeorm_config_1.typeOrmConfig }),
            auth_module_1.AuthModule,
            user_module_1.UsersModule,
            role_module_1.RoleModule,
            permission_module_1.PermissionModule,
            department_module_1.DepartmentModule,
            category_module_1.CategoryModule,
            ticket_module_1.TicketsModule,
            ticket_assignment_module_1.TicketAssignmentModule,
            ticket_comment_module_1.TicketCommentModule,
            ticket_log_module_1.TicketLogModule,
            ticket_attachment_module_1.TicketAttachmentModule,
            cloudinary_module_1.CloudinaryModule,
            chat_session_module_1.ChatSessionModule,
            chat_message_module_1.ChatMessageModule,
            notification_module_1.NotificationsModule,
            knowledge_base_article_module_1.KnowledgeBaseArticleModule,
            report_module_1.ReportModule,
            audit_log_module_1.AuditLogModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map