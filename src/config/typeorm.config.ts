import { TypeOrmModuleOptions } from "@nestjs/typeorm";
import { User } from "../modules/users/entities/user.entity";
import { Department } from "../modules/departments/entities/department.entity";
import { Role } from "../modules/roles/entities/role.entity";
import { Permission } from "../modules/permissions/entities/permission.entity";
import { RolePermission } from "../modules/role-permissions/entities/role-permission.entity";
import { Category } from "../modules/categories/entities/category.entity";
import { Ticket } from "../modules/tickets/entities/ticket.entity";
import { TicketComment } from "../modules/ticket-comments/entities/ticket-comment.entity";
import { TicketLog } from "../modules/ticket-logs/entities/ticket-log.entity";
import { TicketAssignment } from "../modules/ticket-assignments/entities/ticket-assignment.entity";
import { TicketAttachment } from "../modules/ticket-attachments/entities/ticket-attachment.entity";
import { ChatSession } from "../modules/chat-sessions/entities/chat-session.entity";
import { ChatMessage } from "../modules/chat-messages/entities/chat-message.entity";
import { KnowledgeBaseArticle } from "../modules/knowledge-base-articles/entities/knowledge-base-article.entity";
import { AuditLog } from "../modules/audit-logs/entities/audit-log.entity";
import { Notification } from "../modules/notifications/entities/notification.entity";
import { Report } from "../modules/reports/entities/report.entity";
import { ResourceItem } from "../modules/resources/entities/resource.entity";
import { PricingPlan } from "../modules/pricing-plans/entities/pricing-plan.entity";

export function typeOrmConfig(): TypeOrmModuleOptions {
  const dbUrl = process.env.DATABASE_URL?.trim();
  const isServerless =
    process.env.NETLIFY === "true" ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
  const isSslNeeded =
    process.env.DB_SSL === "true" ||
    (!!dbUrl && (dbUrl.includes("sslmode=require") || dbUrl.includes("neon.tech")));

  const sslOption = isSslNeeded ? { rejectUnauthorized: false } : false;
  const poolMax = Number.parseInt(
    process.env.DB_POOL_MAX ?? (isServerless ? "5" : "10"),
    10,
  );

  const entities = [
    User,
    Department,
    Role,
    Permission,
    RolePermission,
    Category,
    Ticket,
    TicketComment,
    TicketLog,
    TicketAssignment,
    TicketAttachment,
    ChatSession,
    ChatMessage,
    KnowledgeBaseArticle,
    Notification,
    Report,
    ResourceItem,
    PricingPlan,
    AuditLog,
  ];

  if (dbUrl) {
    return {
      type: "postgres",
      url: dbUrl,
      ssl: sslOption,
      autoLoadEntities: true,
      entities,
      synchronize: process.env.DB_SYNC === "true",
      logging: process.env.DB_LOGGING === "true",
      extra: {
        max: Number.isFinite(poolMax) ? poolMax : 5,
      },
    };
  }

  return {
    type: "postgres",
    host: process.env.DB_HOST ?? "localhost",
    port: parseInt(process.env.DB_PORT ?? "5431", 10),
    username: process.env.DB_USER ?? "postgres",
    password: process.env.DB_PASSWORD ?? "root",
    database: process.env.DB_NAME ?? "db_tms",
    ssl: sslOption,
    autoLoadEntities: true,
    entities,
    synchronize: process.env.DB_SYNC === "true",
    logging: process.env.DB_LOGGING === "true",
    extra: {
      max: Number.isFinite(poolMax) ? poolMax : 5,
    },
  };
}

