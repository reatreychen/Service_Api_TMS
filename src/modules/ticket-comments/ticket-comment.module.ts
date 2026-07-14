import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TicketComment } from './entities/ticket-comment.entity';
import { TicketCommentService } from './ticket-comment.service';
import { TicketCommentController } from './ticket-comment.controller';

@Module({
  imports: [TypeOrmModule.forFeature([TicketComment])],
  controllers: [TicketCommentController],
  providers: [TicketCommentService],
  exports: [TicketCommentService],
})
export class TicketCommentModule {}
