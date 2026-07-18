import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiOkResponse, ApiCreatedResponse } from '@nestjs/swagger';
import { TicketLogService } from './ticket-log.service';
import { CreateTicketLogDto } from './dto/create-ticket-log.dto';
import { QueryTicketLogDto } from './dto/query-ticket-log.dto';
import { TicketLog } from './entities/ticket-log.entity';
import { ApiResponse } from '../../comon/interfaces/api-response.interface';

@ApiTags('Ticket-logs')
@Controller('ticket-logs')
export class TicketLogController {
  constructor(private readonly service: TicketLogService) {}

  @Post()
  @ApiOperation({ summary: 'Record an audit log entry for a ticket' })
  @ApiCreatedResponse({ type: TicketLog })
  create(@Body() dto: CreateTicketLogDto): Promise<ApiResponse<TicketLog>> {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all ticket logs, optionally filtered by ticketId, actorId, or action' })
  @ApiOkResponse({ type: [TicketLog] })
  findAll(@Query() query: QueryTicketLogDto): Promise<ApiResponse<{
    data: TicketLog[];
    meta: { total: number };
  }>> {
    return this.service.findAll(query);
  }

  @Get('ticket/:ticketId')
  @ApiOperation({ summary: 'Get full chronological audit trail for a specific ticket' })
  @ApiOkResponse({ type: [TicketLog] })
  findByTicket(@Param('ticketId', ParseUUIDPipe) ticketId: string): Promise<ApiResponse<TicketLog[]>> {
    return this.service.findByTicket(ticketId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single ticket log entry by ID' })
  @ApiOkResponse({ type: TicketLog })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ApiResponse<TicketLog>> {
    return this.service.findOne(id);
  }
}
