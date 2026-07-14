import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/typeorm.config';
import { AuthModule } from './modules/auth/auth.module';
import {UsersModule} from "./modules/users/user.module";
import {RoleModule} from "./modules/roles/role.module";
import {PermissionModule} from "./modules/permissions/permission.module";
import {RolePermissionModule} from "./modules/role-permissions/role-permission.module";
import {DepartmentModule} from "./modules/departments/department.module";
import {CategoryModule} from "./modules/categories/category.module";
import { TicketsModule } from './modules/tickets/ticket.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({ useFactory: typeOrmConfig }),
    // AuditLogModule,
    CategoryModule,
    // ChatMessageModule,
    // ChatSessionModule,
      DepartmentModule,
    // KnowledgeBaseArticleModule,
    // NotificationModule,
      PermissionModule,
    // ReportModule,
      RolePermissionModule,
      RoleModule,
    // TicketAssignmentModule,
    // TicketAttachmentModule,
    // TicketCommentModule,
    // TicketLogModule,
    TicketsModule,
    UsersModule,
    AuthModule,
  ],
})
export class AppModule {}
