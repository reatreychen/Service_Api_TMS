import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TicketLog } from './entities/ticket-log.entity';
import { TicketLogService } from './ticket-log.service';
import { TicketLogController } from './ticket-log.controller';

@Module({
  imports: [TypeOrmModule.forFeature([TicketLog])],
  controllers: [TicketLogController],
  providers: [TicketLogService],
  exports: [TicketLogService],
})
export class TicketLogModule {}
