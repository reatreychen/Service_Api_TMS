"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.typeOrmConfig = typeOrmConfig;
const user_entity_1 = require("../modules/users/entities/user.entity");
const department_entity_1 = require("../modules/departments/entities/department.entity");
const role_entity_1 = require("../modules/roles/entities/role.entity");
const permission_entity_1 = require("../modules/permissions/entities/permission.entity");
const role_permission_entity_1 = require("../modules/role-permissions/entities/role-permission.entity");
const category_entity_1 = require("../modules/categories/entities/category.entity");
const ticket_entity_1 = require("../modules/tickets/entities/ticket.entity");
const ticket_comment_entity_1 = require("../modules/ticket-comments/entities/ticket-comment.entity");
const ticket_log_entity_1 = require("../modules/ticket-logs/entities/ticket-log.entity");
const ticket_assignment_entity_1 = require("../modules/ticket-assignments/entities/ticket-assignment.entity");
const ticket_attachment_entity_1 = require("../modules/ticket-attachments/entities/ticket-attachment.entity");
const chat_session_entity_1 = require("../modules/chat-sessions/entities/chat-session.entity");
const chat_message_entity_1 = require("../modules/chat-messages/entities/chat-message.entity");
const knowledge_base_article_entity_1 = require("../modules/knowledge-base-articles/entities/knowledge-base-article.entity");
const audit_log_entity_1 = require("../modules/audit-logs/entities/audit-log.entity");
const notification_entity_1 = require("../modules/notifications/entities/notification.entity");
const report_entity_1 = require("../modules/reports/entities/report.entity");
function typeOrmConfig() {
    return {
        type: "postgres",
        host: process.env.DB_HOST ?? "localhost",
        port: parseInt(process.env.DB_PORT ?? "5431", 10),
        username: process.env.DB_USER ?? "postgres",
        password: process.env.DB_PASSWORD ?? "root",
        database: process.env.DB_NAME ?? "db_tms",
        autoLoadEntities: true,
        entities: [
            user_entity_1.User,
            department_entity_1.Department,
            role_entity_1.Role,
            permission_entity_1.Permission,
            role_permission_entity_1.RolePermission,
            category_entity_1.Category,
            ticket_entity_1.Ticket,
            ticket_comment_entity_1.TicketComment,
            ticket_log_entity_1.TicketLog,
            ticket_assignment_entity_1.TicketAssignment,
            ticket_attachment_entity_1.TicketAttachment,
            chat_session_entity_1.ChatSession,
            chat_message_entity_1.ChatMessage,
            knowledge_base_article_entity_1.KnowledgeBaseArticle,
            notification_entity_1.Notification,
            report_entity_1.Report,
            audit_log_entity_1.AuditLog,
        ],
        synchronize: process.env.DB_SYNC === "true",
        logging: process.env.DB_LOGGING === "true",
    };
}
//# sourceMappingURL=typeorm.config.js.map