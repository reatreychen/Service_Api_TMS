"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiWrappedResponse = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const api_response_dto_1 = require("../dto/api-response.dto");
const ApiWrappedResponse = (model, isArray = false) => (0, common_1.applyDecorators)((0, swagger_1.ApiExtraModels)(api_response_dto_1.ApiResponseDto, model), (0, swagger_1.ApiOkResponse)({
    schema: {
        allOf: [
            { $ref: (0, swagger_1.getSchemaPath)(api_response_dto_1.ApiResponseDto) },
            {
                properties: {
                    data: isArray
                        ? { type: 'array', items: { $ref: (0, swagger_1.getSchemaPath)(model) } }
                        : { $ref: (0, swagger_1.getSchemaPath)(model) },
                },
            },
        ],
    },
}));
exports.ApiWrappedResponse = ApiWrappedResponse;
//# sourceMappingURL=api-response-wrapper.decorator.js.map