import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TicketAttachment } from './entities/ticket-attachment.entity';
import { CreateTicketAttachmentDto } from './dto/create-ticket-attachment.dto';
import { UpdateTicketAttachmentDto } from './dto/update-ticket-attachment.dto';

@Injectable()
export class TicketAttachmentService {
  constructor(
    @InjectRepository(TicketAttachment)
    private readonly repo: Repository<TicketAttachment>,
  ) {}

  create(dto: CreateTicketAttachmentDto) {
  }

  findAll() {
    return this.repo.find();
  }

  async findOne(id: string) {
    const entity = await this.repo.findOne({ where: { id } as any });
    if (!entity) {
      throw new NotFoundException(`TicketAttachment with id ${id} not found`);
    }
    return entity;
  }

  async update(id: string, dto: UpdateTicketAttachmentDto) {
    const entity = await this.findOne(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.findOne(id);
    return this.repo.remove(entity);
  }
}
