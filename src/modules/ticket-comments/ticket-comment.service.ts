import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TicketComment } from './entities/ticket-comment.entity';
import { CreateTicketCommentDto } from './dto/create-ticket-comment.dto';
import { UpdateTicketCommentDto } from './dto/update-ticket-comment.dto';
import { QueryTicketCommentDto } from './dto/query-ticket-comment.dto';
import { ApiResponse } from '../../comon/interfaces/api-response.interface';
import { ResponseHelper } from '../../comon/helpers/response.helper';

@Injectable()
export class TicketCommentService {
  private readonly logger = new Logger(TicketCommentService.name);

  constructor(
    @InjectRepository(TicketComment)
    private readonly repo: Repository<TicketComment>,
  ) {}

  async create(dto: CreateTicketCommentDto): Promise<ApiResponse<TicketComment>> {
    const entity = this.repo.create(dto as Partial<TicketComment>);
    try {
      const saved = await this.repo.save(entity);
      return ResponseHelper.success('Ticket comment created successfully', saved);
    } catch (error) {
      this.logger.error(`Failed to create ticket comment: ${error.message}`);
      throw new BadRequestException('Could not create ticket comment');
    }
  }

  async findAll(query: QueryTicketCommentDto): Promise<ApiResponse<{
    data: TicketComment[];
    meta: { total: number }
  }>> {
    const qb = this.repo.createQueryBuilder('comment')
      .leftJoinAndSelect('comment.user', 'user')
      .orderBy('comment.createdAt', 'ASC');

    if (query.ticketId) {
      qb.andWhere('comment.ticketId = :ticketId', { ticketId: query.ticketId });
    }
    if (query.userId) {
      qb.andWhere('comment.userId = :userId', { userId: query.userId });
    }

    const [data, total] = await qb.getManyAndCount();
    return ResponseHelper.success('Ticket comments fetched successfully', {
      data,
      meta: { total },
    });
  }

  async findByTicket(ticketId: string): Promise<ApiResponse<TicketComment[]>> {
    const comments = await this.repo.find({
      where: { ticketId },
      relations: ['user'],
      order: { createdAt: 'ASC' },
    });
    return ResponseHelper.success('Ticket comments fetched successfully', comments);
  }

  async findOne(id: string): Promise<ApiResponse<TicketComment>> {
    const entity = await this.repo.findOne({ 
      where: { id } as any,
      relations: ['user'],
    });
    if (!entity) {
      throw new NotFoundException(`Ticket comment ${id} not found`);
    }
    return ResponseHelper.success('Ticket comment fetched successfully', entity);
  }

  async update(id: string, dto: UpdateTicketCommentDto): Promise<ApiResponse<TicketComment>> {
    const entityResponse = await this.findOne(id);
    const entity = entityResponse.data as TicketComment;
    
    Object.assign(entity, dto);
    
    try {
      const saved = await this.repo.save(entity);
      return ResponseHelper.success('Ticket comment updated successfully', saved);
    } catch (error) {
      this.logger.error(`Failed to update ticket comment: ${error.message}`);
      throw new BadRequestException('Could not update ticket comment');
    }
  }

  async remove(id: string): Promise<void> {
    const result = await this.repo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Ticket comment ${id} not found`);
    }
  }
}
