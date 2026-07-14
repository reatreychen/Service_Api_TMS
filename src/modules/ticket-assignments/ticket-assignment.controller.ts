import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiOkResponse, ApiCreatedResponse } from '@nestjs/swagger';
import { CreateTicketAssignmentDto } from './dto/create-ticket-assignment.dto';
import { QueryTicketAssignmentDto } from './dto/query-ticket-assignment.dto';
import { TicketAssignment } from './entities/ticket-assignment.entity';
import {TicketAssignmentService} from "./ticket-assignment.service";
import {ApiResponse} from "../../comon/interfaces/api-response.interface";

@ApiTags('ticket-assignments')
@Controller('ticket-assignments')
export class TicketAssignmentsController {
  constructor(private readonly assignmentsService: TicketAssignmentService) {}

  @Post()
  @ApiOperation({ summary: 'Assign a ticket to a user' })
  @ApiCreatedResponse({ type: TicketAssignment })
  create(@Body() dto: CreateTicketAssignmentDto): Promise<ApiResponse<TicketAssignment>> {
    return this.assignmentsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List assignments, optionally filtered' })
  @ApiOkResponse({ type: [TicketAssignment] })
  findAll(@Query() query: QueryTicketAssignmentDto): Promise<ApiResponse<{
    data: TicketAssignment[];
    meta: { total: number }
  }>> {
    return this.assignmentsService.findAll(query);
  }

  @Get('ticket/:ticketId')
  @ApiOperation({ summary: 'Get full assignment history for a ticket' })
  @ApiOkResponse({ type: [TicketAssignment] })
  findByTicket(
      @Param('ticketId', ParseUUIDPipe) ticketId: string,
  ): Promise<TicketAssignment[]> {
    return this.assignmentsService.findByTicket(ticketId);
  }

  @Get('ticket/:ticketId/current')
  @ApiOperation({ summary: 'Get the current (most recent) assignee for a ticket' })
  @ApiOkResponse({ type: TicketAssignment })
  getCurrentAssignment(
      @Param('ticketId', ParseUUIDPipe) ticketId: string,
  ): Promise<TicketAssignment | null> {
    return this.assignmentsService.getCurrentAssignment(ticketId);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get all assignments currently held by a user' })
  @ApiOkResponse({ type: [TicketAssignment] })
  findByAssignedTo(
      @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<TicketAssignment[]> {
    return this.assignmentsService.findByAssignedTo(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single assignment record' })
  @ApiOkResponse({ type: TicketAssignment })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ApiResponse<TicketAssignment>> {
    return this.assignmentsService.findOne(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an assignment record' })
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.assignmentsService.remove(id);
  }
}