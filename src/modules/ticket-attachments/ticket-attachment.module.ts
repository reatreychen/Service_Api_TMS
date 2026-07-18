import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TicketAttachment } from './entities/ticket-attachment.entity';
import { TicketAttachmentService } from './ticket-attachment.service';
import { TicketAttachmentController } from './ticket-attachment.controller';
import { CloudinaryModule } from '../../cloudinary/cloudinary.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TicketAttachment]),
    CloudinaryModule,
  ],
  controllers: [TicketAttachmentController],
  providers: [TicketAttachmentService],
  exports: [TicketAttachmentService],
})
export class TicketAttachmentModule {}
