import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { TicketAttachmentService } from './ticket-attachment.service';
import { CreateTicketAttachmentDto } from './dto/create-ticket-attachment.dto';
import { UpdateTicketAttachmentDto } from './dto/update-ticket-attachment.dto';

@Controller('ticket-attachments')
export class TicketAttachmentController {
  constructor(private readonly service: TicketAttachmentService) {}

  @Post()
  create(@Body() dto: CreateTicketAttachmentDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTicketAttachmentDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
