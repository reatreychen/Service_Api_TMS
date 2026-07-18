import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TicketLog } from './entities/ticket-log.entity';
import { CreateTicketLogDto } from './dto/create-ticket-log.dto';
import { QueryTicketLogDto } from './dto/query-ticket-log.dto';
import { ApiResponse } from '../../comon/interfaces/api-response.interface';
import { ResponseHelper } from '../../comon/helpers/response.helper';

@Injectable()
export class TicketLogService {
  private readonly logger = new Logger(TicketLogService.name);

  constructor(
    @InjectRepository(TicketLog)
    private readonly repo: Repository<TicketLog>,
  ) {}

  /**
   * Records an audit event. Called internally by other services when a ticket changes.
   */
  async create(dto: CreateTicketLogDto): Promise<ApiResponse<TicketLog>> {
    const entity = this.repo.create(dto as Partial<TicketLog>);
    try {
      const saved = await this.repo.save(entity);
      return ResponseHelper.success('Ticket log recorded successfully', saved);
    } catch (error) {
      this.logger.error(`Failed to record ticket log: ${error.message}`);
      throw new BadRequestException('Could not record ticket log');
    }
  }

  /**
   * Query all logs, optionally filtered by ticketId, actorId, and/or action.
   * Results are sorted chronologically (oldest first) for audit readability.
   */
  async findAll(query: QueryTicketLogDto): Promise<ApiResponse<{
    data: TicketLog[];
    meta: { total: number };
  }>> {
    const qb = this.repo.createQueryBuilder('log')
      .leftJoinAndSelect('log.actor', 'actor')
      .orderBy('log.createdAt', 'ASC');

    if (query.ticketId) {
      qb.andWhere('log.ticketId = :ticketId', { ticketId: query.ticketId });
    }
    if (query.actorId) {
      qb.andWhere('log.actorId = :actorId', { actorId: query.actorId });
    }
    if (query.action) {
      qb.andWhere('log.action = :action', { action: query.action });
    }

    const [data, total] = await qb.getManyAndCount();
    return ResponseHelper.success('Ticket logs fetched successfully', {
      data,
      meta: { total },
    });
  }

  /**
   * Get the full chronological audit trail for a specific ticket.
   */
  async findByTicket(ticketId: string): Promise<ApiResponse<TicketLog[]>> {
    const logs = await this.repo.find({
      where: { ticketId },
      relations: ['actor'],
      order: { createdAt: 'ASC' },
    });
    return ResponseHelper.success('Ticket audit trail fetched successfully', logs);
  }

  /**
   * Get a single log entry by ID.
   */
  async findOne(id: string): Promise<ApiResponse<TicketLog>> {
    const entity = await this.repo.findOne({
      where: { id } as any,
      relations: ['actor', 'ticket'],
    });
    if (!entity) {
      throw new NotFoundException(`Ticket log ${id} not found`);
    }
    return ResponseHelper.success('Ticket log fetched successfully', entity);
  }
}
