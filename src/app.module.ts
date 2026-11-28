import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/typeorm.config';
import { AuthModule } from './modules/auth/auth.module';
import {UsersModule} from "./modules/users/user.module";
import {RoleModule} from "./modules/roles/role.module";
import {PermissionModule} from "./modules/permissions/permission.module";
import { RolePermissionModule } from "./modules/role-permissions/role-permission.module";
import {DepartmentModule} from "./modules/departments/department.module";
import {CategoryModule} from "./modules/categories/category.module";
import { TicketsModule } from './modules/tickets/ticket.module';
import {TicketAssignmentModule} from "./modules/ticket-assignments/ticket-assignment.module";
import { TicketCommentModule } from './modules/ticket-comments/ticket-comment.module';
import { TicketLogModule } from './modules/ticket-logs/ticket-log.module';
import { TicketAttachmentModule } from './modules/ticket-attachments/ticket-attachment.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { ChatSessionModule } from './modules/chat-sessions/chat-session.module';
import { ChatMessageModule } from './modules/chat-messages/chat-message.module';
import { NotificationsModule } from './modules/notifications/notification.module';
import { KnowledgeBaseArticleModule } from './modules/knowledge-base-articles/knowledge-base-article.module';
import { ReportModule } from './modules/reports/report.module';
import { AuditLogModule } from './modules/audit-logs/audit-log.module';
import { ResourcesModule } from './modules/resources/resource.module';
import { TelegramModule } from './modules/telegram/telegram.module';
import { AiAssistModule } from './modules/ai-assist/ai-assist.module';
import { PricingPlanModule } from './modules/pricing-plans/pricing-plan.module';
import { HealthController } from './health.controller';

@Module({
  controllers: [HealthController],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        `.env.${process.env.NODE_ENV || 'development'}.local`,
        `.env.${process.env.NODE_ENV || 'development'}`,
        '.env.local',
        '.env',
      ],
    }),
    TypeOrmModule.forRootAsync({ useFactory: typeOrmConfig }),
    AuthModule,
    UsersModule,
    RoleModule,
    PermissionModule,
    RolePermissionModule,
    DepartmentModule,
    CategoryModule,
    TicketsModule,
    TicketAssignmentModule,
    TicketCommentModule,
    TicketLogModule,
    TicketAttachmentModule,
    CloudinaryModule,
    ChatSessionModule,
    ChatMessageModule,
    NotificationsModule,
    KnowledgeBaseArticleModule,
    ReportModule,
    AuditLogModule,
    ResourcesModule,
    TelegramModule,
    AiAssistModule,
    PricingPlanModule,
  ],
})
export class AppModule {}
