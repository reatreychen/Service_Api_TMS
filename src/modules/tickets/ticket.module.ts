import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Ticket } from "./entities/ticket.entity";
import { TicketLog } from "../ticket-logs/entities/ticket-log.entity";
import { TicketAssignment } from "../ticket-assignments/entities/ticket-assignment.entity";
import { User } from "../users/entities/user.entity";
import { CategoryModule } from "../categories/category.module";
import { TicketsController } from "./ticket.controller";
import { TicketService } from "./ticket.service";
import { PermissionModule } from "../permissions/permission.module";
import { NotificationsModule } from "../notifications/notification.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Ticket, TicketLog, TicketAssignment, User]),
    CategoryModule,
    PermissionModule,
    NotificationsModule,
  ],
  controllers: [TicketsController],
  providers: [TicketService],
  exports: [TypeOrmModule, TicketService],
})
export class TicketsModule {}
