import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatMessage } from './entities/chat-message.entity';
import { CreateChatMessageDto } from './dto/create-chat-message.dto';
import { UpdateChatMessageDto } from './dto/update-chat-message.dto';
import { ApiResponse } from '../../comon/interfaces/api-response.interface';
import { ResponseHelper } from '../../comon/helpers/response.helper';

@Injectable()
export class ChatMessageService {
  constructor(
    @InjectRepository(ChatMessage)
    private readonly repo: Repository<ChatMessage>,
  ) {}

  async create(dto: CreateChatMessageDto): Promise<ApiResponse<ChatMessage>> {
    const entity = this.repo.create(dto as Partial<ChatMessage>);
    const saved = await this.repo.save(entity);
    return ResponseHelper.success('Message created successfully', saved);
  }

  async findBySessionId(sessionId: string): Promise<ApiResponse<ChatMessage[]>> {
    const messages = await this.repo.find({
      where: { sessionId },
      relations: ['sender'],
      order: { createdAt: 'ASC' },
    });
    return ResponseHelper.success('Messages fetched successfully', messages);
  }

  async findAll(): Promise<ApiResponse<ChatMessage[]>> {
    const messages = await this.repo.find();
    return ResponseHelper.success('Messages fetched successfully', messages);
  }

  async findOne(id: string): Promise<ApiResponse<ChatMessage>> {
    const entity = await this.repo.findOne({ where: { id } as any, relations: ['sender'] });
    if (!entity) {
      throw new NotFoundException(`ChatMessage with id ${id} not found`);
    }
    return ResponseHelper.success('Message fetched successfully', entity);
  }

  async update(id: string, dto: UpdateChatMessageDto): Promise<ApiResponse<ChatMessage>> {
    const res = await this.findOne(id);
    const entity = res.data as ChatMessage;
    Object.assign(entity, dto);
    const updated = await this.repo.save(entity);
    return ResponseHelper.success('Message updated successfully', updated);
  }

  async remove(id: string): Promise<void> {
    const res = await this.findOne(id);
    const entity = res.data as ChatMessage;
    await this.repo.remove(entity);
  }
}
