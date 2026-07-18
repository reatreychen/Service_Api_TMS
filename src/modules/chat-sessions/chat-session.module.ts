import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatSession } from './entities/chat-session.entity';
import { ChatSessionService } from './chat-session.service';
import { ChatSessionController } from './chat-session.controller';
import { ChatMessageModule } from '../chat-messages/chat-message.module';
import { ChatGateway } from './chat.gateway';

@Module({
  imports: [
    TypeOrmModule.forFeature([ChatSession]),
    ChatMessageModule,
  ],
  controllers: [ChatSessionController],
  providers: [ChatSessionService, ChatGateway],
  exports: [ChatSessionService],
})
export class ChatSessionModule {}
