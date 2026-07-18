import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { ChatSession } from './entities/chat-session.entity';
import { CreateChatSessionDto } from './dto/create-chat-session.dto';
import { UpdateChatSessionDto } from './dto/update-chat-session.dto';
import { QueryChatSessionDto } from './dto/query-chat-session.dto';
import { ApiResponse } from '../../comon/interfaces/api-response.interface';
import { ResponseHelper } from '../../comon/helpers/response.helper';

@Injectable()
export class ChatSessionService {
  constructor(
    @InjectRepository(ChatSession)
    private readonly repo: Repository<ChatSession>,
  ) {}

  async create(dto: CreateChatSessionDto): Promise<ApiResponse<ChatSession>> {
    const entity = this.repo.create(dto as Partial<ChatSession>);
    const saved = await this.repo.save(entity);
    return ResponseHelper.success('Chat session created successfully', saved);
  }

  async findAll(query: QueryChatSessionDto): Promise<ApiResponse<ChatSession[]>> {
    const where: any = {};
    if (query.agentId) where.agentId = query.agentId;
    if (query.customerId) where.customerId = query.customerId;
    if (query.active) where.endedAt = IsNull();

    const sessions = await this.repo.find({
      where,
      relations: ['customer', 'agent'],
      order: { startedAt: 'DESC' },
    });
    return ResponseHelper.success('Sessions fetched successfully', sessions);
  }

  async findOne(id: string): Promise<ApiResponse<ChatSession>> {
    const entity = await this.repo.findOne({ 
      where: { id } as any,
      relations: ['customer', 'agent'],
    });
    if (!entity) {
      throw new NotFoundException(`ChatSession with id ${id} not found`);
    }
    return ResponseHelper.success('Session fetched successfully', entity);
  }

  async update(id: string, dto: UpdateChatSessionDto): Promise<ApiResponse<ChatSession>> {
    const res = await this.findOne(id);
    const entity = res.data as ChatSession;
    Object.assign(entity, dto);
    const updated = await this.repo.save(entity);
    return ResponseHelper.success('Session updated successfully', updated);
  }

  async endSession(id: string): Promise<ApiResponse<ChatSession>> {
    const res = await this.findOne(id);
    const entity = res.data as ChatSession;
    if (!entity.endedAt) {
      entity.endedAt = new Date();
      await this.repo.save(entity);
    }
    return ResponseHelper.success('Session ended successfully', entity);
  }

  async remove(id: string): Promise<void> {
    const res = await this.findOne(id);
    const entity = res.data as ChatSession;
    await this.repo.remove(entity);
  }
}
