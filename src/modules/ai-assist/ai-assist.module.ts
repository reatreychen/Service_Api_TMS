import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiAssistService } from './ai-assist.service';
import { AiAssistController } from './ai-assist.controller';
import { KnowledgeBaseArticleModule } from '../knowledge-base-articles/knowledge-base-article.module';
import { Ticket } from '../tickets/entities/ticket.entity';
import { User } from '../users/entities/user.entity';
import { Category } from '../categories/entities/category.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Ticket, User, Category]),
    KnowledgeBaseArticleModule,
  ],
  controllers: [AiAssistController],
  providers: [AiAssistService],
  exports: [AiAssistService],
})
export class AiAssistModule {}
