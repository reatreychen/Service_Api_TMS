"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.KnowledgeBaseArticleModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const knowledge_base_article_entity_1 = require("./entities/knowledge-base-article.entity");
const knowledge_base_article_service_1 = require("./knowledge-base-article.service");
const knowledge_base_article_controller_1 = require("./knowledge-base-article.controller");
let KnowledgeBaseArticleModule = class KnowledgeBaseArticleModule {
};
exports.KnowledgeBaseArticleModule = KnowledgeBaseArticleModule;
exports.KnowledgeBaseArticleModule = KnowledgeBaseArticleModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([knowledge_base_article_entity_1.KnowledgeBaseArticle])],
        controllers: [knowledge_base_article_controller_1.KnowledgeBaseArticleController],
        providers: [knowledge_base_article_service_1.KnowledgeBaseArticleService],
        exports: [knowledge_base_article_service_1.KnowledgeBaseArticleService],
    })
], KnowledgeBaseArticleModule);
//# sourceMappingURL=knowledge-base-article.module.js.map