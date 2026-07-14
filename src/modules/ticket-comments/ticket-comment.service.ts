import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TicketComment } from './entities/ticket-comment.entity';
import { CreateTicketCommentDto } from './dto/create-ticket-comment.dto';
import { UpdateTicketCommentDto } from './dto/update-ticket-comment.dto';

@Injectable()
export class TicketCommentService {
  constructor(
    @InjectRepository(TicketComment)
    private readonly repo: Repository<TicketComment>,
  ) {}

  create(dto: CreateTicketCommentDto) {
    const entity = this.repo.create(dto as Partial<TicketComment>);
    return this.repo.save(entity);
  }

  findAll() {
    return this.repo.find();
  }

  async findOne(id: string) {
    const entity = await this.repo.findOne({ where: { id } as any });
    if (!entity) {
      throw new NotFoundException(`TicketComment with id ${id} not found`);
    }
    return entity;
  }

  async update(id: string, dto: UpdateTicketCommentDto) {
    const entity = await this.findOne(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.findOne(id);
    return this.repo.remove(entity);
  }
}
