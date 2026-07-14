"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateChatSessionDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const create_chat_session_dto_1 = require("./create-chat-session.dto");
class UpdateChatSessionDto extends (0, mapped_types_1.PartialType)(create_chat_session_dto_1.CreateChatSessionDto) {
}
exports.UpdateChatSessionDto = UpdateChatSessionDto;
//# sourceMappingURL=update-chat-session.dto.js.map