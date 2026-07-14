import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KnowledgeBaseArticle } from './entities/knowledge-base-article.entity';
import { KnowledgeBaseArticleService } from './knowledge-base-article.service';
import { KnowledgeBaseArticleController } from './knowledge-base-article.controller';

@Module({
  imports: [TypeOrmModule.forFeature([KnowledgeBaseArticle])],
  controllers: [KnowledgeBaseArticleController],
  providers: [KnowledgeBaseArticleService],
  exports: [KnowledgeBaseArticleService],
})
export class KnowledgeBaseArticleModule {}
