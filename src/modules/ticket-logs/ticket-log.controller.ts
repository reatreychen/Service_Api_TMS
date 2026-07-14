import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { TicketLogService } from './ticket-log.service';
import { CreateTicketLogDto } from './dto/create-ticket-log.dto';
import { UpdateTicketLogDto } from './dto/update-ticket-log.dto';

@Controller('ticket-logs')
export class TicketLogController {
  constructor(private readonly service: TicketLogService) {}

  @Post()
  create(@Body() dto: CreateTicketLogDto) {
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
  update(@Param('id') id: string, @Body() dto: UpdateTicketLogDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
