"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateTicketCommentDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const create_ticket_comment_dto_1 = require("./create-ticket-comment.dto");
class UpdateTicketCommentDto extends (0, swagger_1.PartialType)(create_ticket_comment_dto_1.CreateTicketCommentDto) {
}
exports.UpdateTicketCommentDto = UpdateTicketCommentDto;
//# sourceMappingURL=update-ticket-comment.dto.js.map