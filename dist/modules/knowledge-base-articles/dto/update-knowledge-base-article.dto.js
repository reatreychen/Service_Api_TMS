"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateKnowledgeBaseArticleDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const create_knowledge_base_article_dto_1 = require("./create-knowledge-base-article.dto");
class UpdateKnowledgeBaseArticleDto extends (0, mapped_types_1.PartialType)(create_knowledge_base_article_dto_1.CreateKnowledgeBaseArticleDto) {
}
exports.UpdateKnowledgeBaseArticleDto = UpdateKnowledgeBaseArticleDto;
//# sourceMappingURL=update-knowledge-base-article.dto.js.map