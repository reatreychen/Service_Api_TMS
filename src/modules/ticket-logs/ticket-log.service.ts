import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TicketLog } from './entities/ticket-log.entity';
import { CreateTicketLogDto } from './dto/create-ticket-log.dto';
import { UpdateTicketLogDto } from './dto/update-ticket-log.dto';

@Injectable()
export class TicketLogService {
  constructor(
    @InjectRepository(TicketLog)
    private readonly repo: Repository<TicketLog>,
  ) {}

  create(dto: CreateTicketLogDto) {
    const entity = this.repo.create(dto as Partial<TicketLog>);
    return this.repo.save(entity);
  }

  findAll() {
    return this.repo.find();
  }

  async findOne(id: string) {
    const entity = await this.repo.findOne({ where: { id } as any });
    if (!entity) {
      throw new NotFoundException(`TicketLog with id ${id} not found`);
    }
    return entity;
  }

  async update(id: string, dto: UpdateTicketLogDto) {
    const entity = await this.findOne(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.findOne(id);
    return this.repo.remove(entity);
  }
}
