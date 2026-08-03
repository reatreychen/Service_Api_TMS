import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { KnowledgeBaseArticle } from './entities/knowledge-base-article.entity';
import { CreateKnowledgeBaseArticleDto } from './dto/create-knowledge-base-article.dto';
import { UpdateKnowledgeBaseArticleDto } from './dto/update-knowledge-base-article.dto';
import { ApiResponse } from '../../comon/interfaces/api-response.interface';
import { ResponseHelper } from '../../comon/helpers/response.helper';

@Injectable()
export class KnowledgeBaseArticleService {
  constructor(
    @InjectRepository(KnowledgeBaseArticle)
    private readonly repo: Repository<KnowledgeBaseArticle>,
  ) {}

  async create(dto: CreateKnowledgeBaseArticleDto) {
    const { createdBy, ...rest } = dto;
    const article = this.repo.create({
      ...rest,
      createdById: createdBy,
    });
    const saved = await this.repo.save(article);
    return ResponseHelper.success('Article created successfully', saved);
  }

  async findAll(query?: string, all: boolean = false) {
    const count = await this.repo.count();
    if (count === 0) {
      const samples = [
        {
          title: 'Troubleshooting Wi-Fi 6E Connectivity',
          slug: 'kb-20459',
          category: 'Troubleshooting',
          content: 'This guide covers diagnostic procedures for 6GHz frequency band handshakes, WPA3 enterprise authentication protocols, and router firmware updates.',
          published: true,
        },
        {
          title: 'Updated Remote Work Stipend Policy',
          slug: 'kb-8821',
          category: 'Policy',
          content: 'Details regarding hardware allocation allowances, ergonomic home office reimbursements, and monthly internet subvention limits.',
          published: true,
        },
        {
          title: 'Integrating New CRM Webhooks',
          slug: 'kb-9004',
          category: 'Systems',
          content: 'Step-by-step developer guide to setting up webhook endpoints, HMAC SHA-256 signature verification, and event payload listeners.',
          published: false,
        },
        {
          title: 'Legacy VPN Setup (v2.4)',
          slug: 'kb-1022',
          category: 'Systems',
          content: 'Instructions for deprecated OpenVPN clients. Recommended to migrate to WireGuard enterprise gateway.',
          published: true,
        },
      ];
      for (const s of samples) {
        try {
          await this.repo.save(this.repo.create(s));
        } catch {
          // ignore duplicate slug if any
        }
      }
    }

    const where: any = {};
    if (!all) {
      where.published = true;
    }
    if (query) {
      where.title = ILike(`%${query}%`);
    }
    const articles = await this.repo.find({
      where,
      relations: ['createdBy'],
      order: { createdAt: 'DESC' },
    });
    return ResponseHelper.success('Articles retrieved successfully', articles);
  }

  async findOneBySlug(slug: string) {
    const article = await this.repo.findOne({ where: { slug } });
    if (!article) {
      throw new NotFoundException(`Article with slug ${slug} not found`);
    }
    return ResponseHelper.success('Article retrieved successfully', article);
  }

  async update(id: string, dto: UpdateKnowledgeBaseArticleDto) {
    const article = await this.repo.findOne({ where: { id } as any });
    if (!article) {
      throw new NotFoundException(`Article not found`);
    }
    const { createdBy, ...rest } = dto;
    Object.assign(article, rest);
    if (createdBy !== undefined) {
      article.createdById = createdBy;
    }
    const updated = await this.repo.save(article);
    return ResponseHelper.success('Article updated successfully', updated);
  }

  async publish(id: string, published: boolean) {
    const article = await this.repo.findOne({ where: { id } as any });
    if (!article) {
      throw new NotFoundException(`Article not found`);
    }
    article.published = published;
    const updated = await this.repo.save(article);
    return ResponseHelper.success(`Article ${published ? 'published' : 'unpublished'} successfully`, updated);
  }

  async remove(id: string) {
    const article = await this.repo.findOne({ where: { id } as any });
    if (!article) {
      throw new NotFoundException(`Article not found`);
    }
    await this.repo.remove(article);
    return ResponseHelper.success('Article deleted successfully', null);
  }
}
