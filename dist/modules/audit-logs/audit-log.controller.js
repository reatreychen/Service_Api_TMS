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
exports.AuditLogController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const audit_log_service_1 = require("./audit-log.service");
const query_audit_log_dto_1 = require("./dto/query-audit-log.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const require_permission_guard_1 = require("../auth/guards/require-permission.guard");
const Permissions_guard_1 = require("../auth/guards/Permissions.guard");
const audit_log_entity_1 = require("./entities/audit-log.entity");
let AuditLogController = class AuditLogController {
    constructor(service) {
        this.service = service;
    }
    findAll(query) {
        return this.service.findAll(query);
    }
    findOne(id) {
        return this.service.findOne(id);
    }
};
exports.AuditLogController = AuditLogController;
__decorate([
    (0, common_1.Get)(),
    (0, require_permission_guard_1.RequirePermissions)('audit.view'),
    (0, swagger_1.ApiOperation)({ summary: 'List and filter audit logs' }),
    (0, swagger_1.ApiOkResponse)({ description: 'List of audit logs', type: [audit_log_entity_1.AuditLog] }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_audit_log_dto_1.QueryAuditLogDto]),
    __metadata("design:returntype", void 0)
], AuditLogController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, require_permission_guard_1.RequirePermissions)('audit.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a specific audit log detail' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Audit Log ID (UUID)' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Audit log details', type: audit_log_entity_1.AuditLog }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AuditLogController.prototype, "findOne", null);
exports.AuditLogController = AuditLogController = __decorate([
    (0, swagger_1.ApiTags)('audit-logs'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, Permissions_guard_1.PermissionsGuard),
    (0, common_1.Controller)('audit-logs'),
    __metadata("design:paramtypes", [audit_log_service_1.AuditLogService])
], AuditLogController);
//# sourceMappingURL=audit-log.controller.js.map