import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiOkResponse, ApiCreatedResponse } from '@nestjs/swagger';
import { TicketCommentService } from './ticket-comment.service';
import { CreateTicketCommentDto } from './dto/create-ticket-comment.dto';
import { UpdateTicketCommentDto } from './dto/update-ticket-comment.dto';
import { QueryTicketCommentDto } from './dto/query-ticket-comment.dto';
import { TicketComment } from './entities/ticket-comment.entity';
import { ApiResponse } from '../../comon/interfaces/api-response.interface';

@ApiTags('Ticket-comments')
@Controller('ticket-comments')
export class TicketCommentController {
  constructor(private readonly service: TicketCommentService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new ticket comment' })
  @ApiCreatedResponse({ type: TicketComment })
  create(@Body() dto: CreateTicketCommentDto): Promise<ApiResponse<TicketComment>> {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all ticket comments, optionally filtered' })
  @ApiOkResponse({ type: [TicketComment] })
  findAll(@Query() query: QueryTicketCommentDto): Promise<ApiResponse<{
    data: TicketComment[];
    meta: { total: number }
  }>> {
    return this.service.findAll(query);
  }

  @Get('ticket/:ticketId')
  @ApiOperation({ summary: 'Get all comments for a specific ticket' })
  @ApiOkResponse({ type: [TicketComment] })
  findByTicket(@Param('ticketId', ParseUUIDPipe) ticketId: string): Promise<ApiResponse<TicketComment[]>> {
    return this.service.findByTicket(ticketId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single ticket comment by ID' })
  @ApiOkResponse({ type: TicketComment })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ApiResponse<TicketComment>> {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a ticket comment' })
  @ApiOkResponse({ type: TicketComment })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTicketCommentDto,
  ): Promise<ApiResponse<TicketComment>> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a ticket comment' })
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.service.remove(id);
  }
}
