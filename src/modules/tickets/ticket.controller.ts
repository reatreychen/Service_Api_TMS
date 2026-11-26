import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { UpdateTicketStatusDto } from './dto/update-ticket-status.dto';
import { UpdateTicketPriorityDto } from './dto/update-ticket-priority.dto';
import { AssignTicketDto } from './dto/assign-ticket.dto';
import { QueryTicketDto } from './dto/query-ticket.dto';
import { RateTicketDto } from './dto/rate-ticket.dto';
import { TicketResponseDto, TicketListApiResponseDto } from './dto/ticket-response.dto';
import { Ticket } from './entities/ticket.entity';
import {PermissionsGuard} from "../auth/guards/Permissions.guard";
import {JwtAuthGuard} from "../auth/guards/jwt-auth.guard";
import {TicketService} from "./ticket.service";
import {ApiResponse} from "../../comon/interfaces/api-response.interface";
import {RequirePermissions} from "../auth/guards/require-permission.guard";
import { CurrentUser } from '../../comon/decorators/current-user.decorator';

@ApiTags('Tickets')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid access token' })
@ApiForbiddenResponse({ description: 'User lacks the required permission' })
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketService) {}

  @Post()
  @RequirePermissions('tickets:create')
  @ApiOperation({ summary: 'Create a new ticket' })
  @ApiCreatedResponse({ description: 'Ticket created', type: TicketResponseDto })
  @ApiNotFoundResponse({ description: 'Customer, agent, or category not found' })
  create(@Body() dto: CreateTicketDto): Promise<ApiResponse<Ticket>> {
    return this.ticketsService.create(dto);
  }

  @Get()
  @RequirePermissions('tickets:read')
  @ApiOperation({ summary: 'List/search tickets (paginated, filterable)' })
  @ApiOkResponse({ description: 'Paginated list of tickets', type: TicketListApiResponseDto })
  findAll(@Query() query: QueryTicketDto) {
    return this.ticketsService.findAll(query);
  }

  @Get('analytics/overview')
  @ApiOperation({ summary: 'Get ticket triage analytics and SLA watch overview' })
  @ApiOkResponse({ description: 'Ticket analytics overview' })
  getAnalyticsOverview() {
    return this.ticketsService.getAnalyticsOverview();
  }

  @Get(':id')
  @RequirePermissions('tickets:read')
  @ApiOperation({ summary: 'Get a ticket by ID' })
  @ApiParam({ name: 'id', description: 'Ticket UUID' })
  @ApiOkResponse({ description: 'Ticket found', type: TicketResponseDto })
  @ApiNotFoundResponse({ description: 'Ticket not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ApiResponse<Ticket>> {
    return this.ticketsService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('tickets:update')
  @ApiOperation({ summary: 'Update ticket fields (subject, description, category, SLA)' })
  @ApiParam({ name: 'id', description: 'Ticket UUID' })
  @ApiOkResponse({ description: 'Ticket updated', type: TicketResponseDto })
  @ApiNotFoundResponse({ description: 'Ticket, agent, or category not found' })
  update(
      @Param('id', ParseUUIDPipe) id: string,
      @Body() dto: UpdateTicketDto,
  ): Promise<ApiResponse<Ticket>> {
    return this.ticketsService.update(id, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Transition ticket status (enforces the status machine)' })
  @ApiParam({ name: 'id', description: 'Ticket UUID' })
  @ApiOkResponse({ description: 'Status updated', type: TicketResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid status transition' })
  @ApiNotFoundResponse({ description: 'Ticket not found' })
  updateStatus(
      @Param('id', ParseUUIDPipe) id: string,
      @Body() dto: UpdateTicketStatusDto,
      @CurrentUser() user: any,
  ): Promise<ApiResponse<Ticket>> {
    const actorId = user?.userId ?? user?.id ?? user?.sub;
    return this.ticketsService.UpdateStatus(id, dto, actorId, user);
  }

  @Patch(':id/priority')
  @RequirePermissions('tickets:update')
  @ApiOperation({ summary: 'Change ticket priority' })
  @ApiParam({ name: 'id', description: 'Ticket UUID' })
  @ApiOkResponse({ description: 'Priority updated', type: TicketResponseDto })
  @ApiNotFoundResponse({ description: 'Ticket not found' })
  updatePriority(
      @Param('id', ParseUUIDPipe) id: string,
      @Body() dto: UpdateTicketPriorityDto,
      @CurrentUser('userId') actorId: string,
  ): Promise<ApiResponse<Ticket>> {
    return this.ticketsService.updatePriority(id, dto, actorId);
  }

  @Post(':id/assign')
  @RequirePermissions('tickets:assign')
  @ApiOperation({ summary: 'Assign or reassign an agent to a ticket' })
  @ApiParam({ name: 'id', description: 'Ticket UUID' })
  @ApiOkResponse({ description: 'Ticket assigned', type: TicketResponseDto })
  @ApiNotFoundResponse({ description: 'Ticket or agent not found' })
  assign(
      @Param('id', ParseUUIDPipe) id: string,
      @Body() dto: AssignTicketDto,
      @CurrentUser('userId') actorId: string,
  ): Promise<ApiResponse<Ticket>> {
    return this.ticketsService.assign(id, dto, actorId);
  }

  @Patch(':id/rate')
  @ApiOperation({ summary: 'Submit customer rating for a resolved or closed ticket' })
  @ApiParam({ name: 'id', description: 'Ticket UUID' })
  @ApiOkResponse({ description: 'Rating submitted successfully', type: TicketResponseDto })
  rate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RateTicketDto,
  ): Promise<ApiResponse<Ticket>> {
    return this.ticketsService.rateTicket(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('tickets:delete')
  @ApiOperation({ summary: 'Delete a ticket' })
  @ApiParam({ name: 'id', description: 'Ticket UUID' })
  @ApiOkResponse({ description: 'Ticket deleted', type: TicketResponseDto })
  @ApiNotFoundResponse({ description: 'Ticket not found' })
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<ApiResponse<Ticket>> {
    return this.ticketsService.remove(id);
  }
}
