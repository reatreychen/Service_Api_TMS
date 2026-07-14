"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateTicketLogDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const create_ticket_log_dto_1 = require("./create-ticket-log.dto");
class UpdateTicketLogDto extends (0, mapped_types_1.PartialType)(create_ticket_log_dto_1.CreateTicketLogDto) {
}
exports.UpdateTicketLogDto = UpdateTicketLogDto;
//# sourceMappingURL=update-ticket-log.dto.js.map