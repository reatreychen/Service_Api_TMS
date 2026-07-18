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
exports.KnowledgeBaseArticleController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const knowledge_base_article_service_1 = require("./knowledge-base-article.service");
const create_knowledge_base_article_dto_1 = require("./dto/create-knowledge-base-article.dto");
const update_knowledge_base_article_dto_1 = require("./dto/update-knowledge-base-article.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const knowledge_base_article_entity_1 = require("./entities/knowledge-base-article.entity");
let KnowledgeBaseArticleController = class KnowledgeBaseArticleController {
    constructor(service) {
        this.service = service;
    }
    create(req, dto) {
        if (!dto.createdBy && req.user) {
            dto.createdBy = req.user.id;
        }
        return this.service.create(dto);
    }
    findAll(query) {
        return this.service.findAll(query);
    }
    findOne(slug) {
        return this.service.findOneBySlug(slug);
    }
    update(id, dto) {
        return this.service.update(id, dto);
    }
    publish(id, published) {
        return this.service.publish(id, published);
    }
    remove(id) {
        return this.service.remove(id);
    }
};
exports.KnowledgeBaseArticleController = KnowledgeBaseArticleController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create article' }),
    (0, swagger_1.ApiCreatedResponse)({ description: 'The article has been successfully created.', type: knowledge_base_article_entity_1.KnowledgeBaseArticle }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_knowledge_base_article_dto_1.CreateKnowledgeBaseArticleDto]),
    __metadata("design:returntype", void 0)
], KnowledgeBaseArticleController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List/search published articles' }),
    (0, swagger_1.ApiQuery)({ name: 'q', required: false, description: 'Search term for title or content' }),
    (0, swagger_1.ApiOkResponse)({ description: 'List of published articles', type: [knowledge_base_article_entity_1.KnowledgeBaseArticle] }),
    __param(0, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], KnowledgeBaseArticleController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':slug'),
    (0, swagger_1.ApiOperation)({ summary: 'Get article by slug' }),
    (0, swagger_1.ApiParam)({ name: 'slug', description: 'The unique slug of the article' }),
    (0, swagger_1.ApiOkResponse)({ description: 'The found article', type: knowledge_base_article_entity_1.KnowledgeBaseArticle }),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], KnowledgeBaseArticleController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Update article' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'The unique ID (UUID) of the article' }),
    (0, swagger_1.ApiOkResponse)({ description: 'The updated article', type: knowledge_base_article_entity_1.KnowledgeBaseArticle }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_knowledge_base_article_dto_1.UpdateKnowledgeBaseArticleDto]),
    __metadata("design:returntype", void 0)
], KnowledgeBaseArticleController.prototype, "update", null);
__decorate([
    (0, common_1.Patch)(':id/publish'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Publish/unpublish article' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'The unique ID (UUID) of the article' }),
    (0, swagger_1.ApiBody)({ schema: { type: 'object', properties: { published: { type: 'boolean' } } } }),
    (0, swagger_1.ApiOkResponse)({ description: 'The published/unpublished article', type: knowledge_base_article_entity_1.KnowledgeBaseArticle }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('published')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Boolean]),
    __metadata("design:returntype", void 0)
], KnowledgeBaseArticleController.prototype, "publish", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Delete article' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'The unique ID (UUID) of the article' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Article deleted successfully' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], KnowledgeBaseArticleController.prototype, "remove", null);
exports.KnowledgeBaseArticleController = KnowledgeBaseArticleController = __decorate([
    (0, swagger_1.ApiTags)('knowledge-base'),
    (0, common_1.Controller)('kb/articles'),
    __metadata("design:paramtypes", [knowledge_base_article_service_1.KnowledgeBaseArticleService])
], KnowledgeBaseArticleController);
//# sourceMappingURL=knowledge-base-article.controller.js.map