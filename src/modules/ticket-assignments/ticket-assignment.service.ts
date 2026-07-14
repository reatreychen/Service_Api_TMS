import {BadRequestException, Injectable, Logger, NotFoundException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TicketAssignment } from './entities/ticket-assignment.entity';
import { CreateTicketAssignmentDto } from './dto/create-ticket-assignment.dto';
import { UpdateTicketAssignmentDto } from './dto/update-ticket-assignment.dto';
import {ApiResponse} from "../../comon/interfaces/api-response.interface";
import {ResponseHelper} from "../../comon/helpers/response.helper";
import {QueryTicketAssignmentDto} from "./dto/query-ticket-assignment.dto";

@Injectable()
export class TicketAssignmentService {
  private readonly logger = new Logger(TicketAssignmentService.name);
  constructor(
    @InjectRepository(TicketAssignment)
    private readonly repo: Repository<TicketAssignment>,
  ) {}

  /**
   * Assign a ticket to a user. Every call inserts a new history row —
   * "current assignee" is derived as the most recent row for a ticket.
   */

  async create(dto: CreateTicketAssignmentDto) : Promise<ApiResponse<TicketAssignment>> {
    if (dto.assignedById === dto.assignedToId) {
      this.logger.debug(
          `User ${dto.assignedById} is self-assigning ticket ${dto.ticketId}`,
      );
    }

    const assignment = this.repo.create({
      ticketId: dto.ticketId,
      assignedById: dto.assignedById,
      assignedToId: dto.assignedToId,
    })
    try {
      const saved = await this.repo.save(assignment);
      return ResponseHelper.success('Ticket created successfully', saved);
    } catch (error) {
      this.logger.error(`Failed to create ticket assignment: ${error.message}`);
      throw new BadRequestException('Could not create ticket assignment');
    }
  }

  async findAll(query : QueryTicketAssignmentDto) : Promise<ApiResponse<{
    data: TicketAssignment[];
    meta: { total: number }
  }>> {
    const qb = this.repo
        .createQueryBuilder('assignment')
        .leftJoinAndSelect('assignment.ticket', 'ticket')
        .leftJoinAndSelect('assignment.assignedBy', 'assignedBy')
        .leftJoinAndSelect('assignment.assignedTo', 'assignedTo')
        .orderBy('assignment.assignedAt', 'DESC');

    if (query.ticketId) {
      qb.andWhere('assignment.ticketId = :ticketId', { ticketId: query.ticketId });
    }
    if (query.assignedToId) {
      qb.andWhere('assignment.assignedToId = :assignedToId', {
        assignedToId: query.assignedToId,
      });
    }
    if (query.assignedById) {
      qb.andWhere('assignment.assignedById = :assignedById', {
        assignedById: query.assignedById,
      });
    }

    const [data, total] = await qb.getManyAndCount();
    return ResponseHelper.success('Ticket assignments fetched successfully', {
      data,
      meta: { total },
    });
  }

  async findOne(id: string) : Promise<ApiResponse<TicketAssignment>> {
    const assignment = await this.repo.findOne({
      where: { id },
      relations: ['ticket', 'assignedBy', 'assignedTo'],
    });

    if (!assignment) {
      throw new NotFoundException(`Ticket assignment ${id} not found`);
    }

    return ResponseHelper.success('Ticket assignment fetched successfully', assignment);
  }

  async findByTicket(ticketId: string): Promise<TicketAssignment[]> {
    return this.repo.find({
      where: { ticketId },
      relations: ['assignedBy', 'assignedTo'],
      order: { assignedAt: 'DESC' },
    });
  }

  async findByAssignedTo(userId: string): Promise<TicketAssignment[]> {
    return this.repo.find({
      where: { assignedToId: userId },
      relations: ['ticket', 'assignedBy'],
      order: { assignedAt: 'DESC' },
    });
  }

  async getCurrentAssignment(ticketId: string): Promise<TicketAssignment | null> {
    return this.repo.findOne({
      where: { ticketId },
      relations: ['assignedBy', 'assignedTo'],
      order: { assignedAt: 'DESC' },
    });
  }

  async remove(id: string): Promise<void> {
    const result = await this.repo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Ticket assignment ${id} not found`);
    }
  }

  async update(id: string, dto: UpdateTicketAssignmentDto) {

  }
}
