"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateTicketAttachmentDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const create_ticket_attachment_dto_1 = require("./create-ticket-attachment.dto");
class UpdateTicketAttachmentDto extends (0, mapped_types_1.PartialType)(create_ticket_attachment_dto_1.CreateTicketAttachmentDto) {
}
exports.UpdateTicketAttachmentDto = UpdateTicketAttachmentDto;
//# sourceMappingURL=update-ticket-attachment.dto.js.map