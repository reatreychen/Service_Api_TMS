import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation} from '@nestjs/swagger';
import { ChatSessionService } from './chat-session.service';
import { ChatMessageService } from '../chat-messages/chat-message.service';
import { ChatGateway } from './chat.gateway';
import { CreateChatSessionDto } from './dto/create-chat-session.dto';
import { QueryChatSessionDto } from './dto/query-chat-session.dto';
import { CreateChatMessageDto } from '../chat-messages/dto/create-chat-message.dto';

@ApiTags('Chat')
@Controller('chat/sessions')
export class ChatSessionController {
  constructor(
    private readonly sessionService: ChatSessionService,
    private readonly messageService: ChatMessageService,
    private readonly chatGateway: ChatGateway,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Start a new chat session' })
  create(@Body() dto: CreateChatSessionDto) {
    return this.sessionService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List chat sessions (can filter by agentId, customerId, active=true)' })
  findAll(@Query() query: QueryChatSessionDto) {
    return this.sessionService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get session detail' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.sessionService.findOne(id);
  }

  @Patch(':id/end')
  @ApiOperation({ summary: 'Close a chat session (sets ended_at)' })
  endSession(@Param('id', ParseUUIDPipe) id: string) {
    return this.sessionService.endSession(id);
  }

  // --- Message Sub-routes ---

  @Get(':id/messages')
  @ApiOperation({ summary: 'Get message history for a session' })
  getSessionMessages(@Param('id', ParseUUIDPipe) id: string) {
    // Validate session exists first
    return this.messageService.findBySessionId(id);
  }

  @Post(':id/messages')
  @ApiOperation({ summary: 'Send a message in a session (broadcasts via WebSocket)' })
  async sendMessage(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateChatMessageDto,
  ) {
    // Ensure the DTO uses the correct session ID from the URL
    dto.sessionId = id;
    const response = await this.messageService.create(dto);
    
    // Broadcast message to WebSocket room
    if (response.data) {
      this.chatGateway.broadcastMessage(id, response.data);
    }

    return response;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a chat session' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.sessionService.remove(id);
  }
}
