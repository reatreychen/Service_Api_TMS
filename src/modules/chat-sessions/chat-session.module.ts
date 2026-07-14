import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatSession } from './entities/chat-session.entity';
import { ChatSessionService } from './chat-session.service';
import { ChatSessionController } from './chat-session.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ChatSession])],
  controllers: [ChatSessionController],
  providers: [ChatSessionService],
  exports: [ChatSessionService],
})
export class ChatSessionModule {}
