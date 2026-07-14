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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReplacePermissionsDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class ReplacePermissionsDto {
}
exports.ReplacePermissionsDto = ReplacePermissionsDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: [
            'a1b2c3d4-1234-5678-9abc-def012345678',
            'e5f6g7h8-1234-5678-9abc-def012345678',
        ],
        description: 'Full list of permission IDs the role should have. Any existing permissions not in this list will be removed, and any missing ones will be added.',
        type: [String],
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayNotEmpty)(),
    (0, class_validator_1.IsUUID)('4', { each: true }),
    __metadata("design:type", Array)
], ReplacePermissionsDto.prototype, "permissionIds", void 0);
//# sourceMappingURL=replace-permissions.dto.js.map