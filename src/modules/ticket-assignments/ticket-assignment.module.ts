import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TicketAssignment } from './entities/ticket-assignment.entity';
import { TicketAssignmentService } from './ticket-assignment.service';
import { TicketAssignmentController } from './ticket-assignment.controller';

@Module({
  imports: [TypeOrmModule.forFeature([TicketAssignment])],
  controllers: [TicketAssignmentController],
  providers: [TicketAssignmentService],
  exports: [TicketAssignmentService],
})
export class TicketAssignmentModule {}
