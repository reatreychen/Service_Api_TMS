import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TicketComment } from './entities/ticket-comment.entity';
import { Ticket } from '../tickets/entities/ticket.entity';
import { TicketCommentService } from './ticket-comment.service';
import { TicketCommentController } from './ticket-comment.controller';
import { NotificationsModule } from '../notifications/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TicketComment, Ticket]),
    NotificationsModule,
  ],
  controllers: [TicketCommentController],
  providers: [TicketCommentService],
  exports: [TicketCommentService],
})
export class TicketCommentModule {}
