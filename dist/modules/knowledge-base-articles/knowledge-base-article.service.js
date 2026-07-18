"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.KnowledgeBaseArticleService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const knowledge_base_article_entity_1 = require("./entities/knowledge-base-article.entity");
const response_helper_1 = require("../../comon/helpers/response.helper");
let KnowledgeBaseArticleService = class KnowledgeBaseArticleService {
    constructor(repo) {
        this.repo = repo;
    }
    async create(dto) {
        const { createdBy, ...rest } = dto;
        const article = this.repo.create({
            ...rest,
            createdById: createdBy,
        });
        const saved = await this.repo.save(article);
        return response_helper_1.ResponseHelper.success('Article created successfully', saved);
    }
    async findAll(query) {
        const where = { published: true };
        if (query) {
            where.title = (0, typeorm_2.ILike)(`%${query}%`);
        }
        const articles = await this.repo.find({ where, order: { createdAt: 'DESC' } });
        return response_helper_1.ResponseHelper.success('Articles retrieved successfully', articles);
    }
    async findOneBySlug(slug) {
        const article = await this.repo.findOne({ where: { slug } });
        if (!article) {
            throw new common_1.NotFoundException(`Article with slug ${slug} not found`);
        }
        return response_helper_1.ResponseHelper.success('Article retrieved successfully', article);
    }
    async update(id, dto) {
        const article = await this.repo.findOne({ where: { id } });
        if (!article) {
            throw new common_1.NotFoundException(`Article not found`);
        }
        const { createdBy, ...rest } = dto;
        Object.assign(article, rest);
        if (createdBy !== undefined) {
            article.createdById = createdBy;
        }
        const updated = await this.repo.save(article);
        return response_helper_1.ResponseHelper.success('Article updated successfully', updated);
    }
    async publish(id, published) {
        const article = await this.repo.findOne({ where: { id } });
        if (!article) {
            throw new common_1.NotFoundException(`Article not found`);
        }
        article.published = published;
        const updated = await this.repo.save(article);
        return response_helper_1.ResponseHelper.success(`Article ${published ? 'published' : 'unpublished'} successfully`, updated);
    }
    async remove(id) {
        const article = await this.repo.findOne({ where: { id } });
        if (!article) {
            throw new common_1.NotFoundException(`Article not found`);
        }
        await this.repo.remove(article);
        return response_helper_1.ResponseHelper.success('Article deleted successfully', null);
    }
};
exports.KnowledgeBaseArticleService = KnowledgeBaseArticleService;
exports.KnowledgeBaseArticleService = KnowledgeBaseArticleService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(knowledge_base_article_entity_1.KnowledgeBaseArticle)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], KnowledgeBaseArticleService);
//# sourceMappingURL=knowledge-base-article.service.js.map