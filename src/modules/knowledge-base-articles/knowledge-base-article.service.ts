import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KnowledgeBaseArticle } from './entities/knowledge-base-article.entity';
import { CreateKnowledgeBaseArticleDto } from './dto/create-knowledge-base-article.dto';
import { UpdateKnowledgeBaseArticleDto } from './dto/update-knowledge-base-article.dto';

@Injectable()
export class KnowledgeBaseArticleService {
  constructor(
    @InjectRepository(KnowledgeBaseArticle)
    private readonly repo: Repository<KnowledgeBaseArticle>,
  ) {}

  create(dto: CreateKnowledgeBaseArticleDto) {
  }

  findAll() {
    return this.repo.find();
  }

  async findOne(id: string) {
    const entity = await this.repo.findOne({ where: { id } as any });
    if (!entity) {
      throw new NotFoundException(`KnowledgeBaseArticle with id ${id} not found`);
    }
    return entity;
  }

  async update(id: string, dto: UpdateKnowledgeBaseArticleDto) {
    const entity = await this.findOne(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.findOne(id);
    return this.repo.remove(entity);
  }
}
