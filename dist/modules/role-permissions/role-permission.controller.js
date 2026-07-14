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
exports.RolePermissionsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const create_role_permission_dto_1 = require("./dto/create-role-permission.dto");
const assign_permissions_dto_1 = require("./dto/assign-permissions.dto");
const replace_permissions_dto_1 = require("./dto/replace-permissions.dto");
const role_permission_entity_1 = require("./entities/role-permission.entity");
const permission_entity_1 = require("../permissions/entities/permission.entity");
const role_entity_1 = require("../roles/entities/role.entity");
const role_permission_service_1 = require("./role-permission.service");
const api_response_wrapper_decorator_1 = require("../../comon/decorators/api-response-wrapper.decorator");
let RolePermissionsController = class RolePermissionsController {
    constructor(rolePermissionsService) {
        this.rolePermissionsService = rolePermissionsService;
    }
    create(dto) {
        return this.rolePermissionsService.create(dto);
    }
    findAll() {
        return this.rolePermissionsService.findAll();
    }
    findOne(id) {
        return this.rolePermissionsService.findOne(id);
    }
    remove(id) {
        return this.rolePermissionsService.remove(id);
    }
    findByRole(roleId) {
        return this.rolePermissionsService.findByRole(roleId);
    }
    assign(roleId, dto) {
        return this.rolePermissionsService.assign(roleId, dto);
    }
    replace(roleId, dto) {
        return this.rolePermissionsService.replace(roleId, dto);
    }
    revoke(roleId, permissionId) {
        return this.rolePermissionsService.revoke(roleId, permissionId);
    }
    findByPermission(permissionId) {
        return this.rolePermissionsService.findByPermission(permissionId);
    }
};
exports.RolePermissionsController = RolePermissionsController;
__decorate([
    (0, common_1.Post)('role-permissions'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a single role-permission link' }),
    (0, api_response_wrapper_decorator_1.ApiWrappedResponse)(role_permission_entity_1.RolePermission),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_role_permission_dto_1.CreateRolePermissionDto]),
    __metadata("design:returntype", void 0)
], RolePermissionsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('role-permissions'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all role-permission links' }),
    (0, api_response_wrapper_decorator_1.ApiWrappedResponse)(role_permission_entity_1.RolePermission, true),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], RolePermissionsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('role-permissions/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a role-permission link by its own id' }),
    (0, swagger_1.ApiParam)({ name: 'id', example: 'a1b2c3d4-...' }),
    (0, api_response_wrapper_decorator_1.ApiWrappedResponse)(role_permission_entity_1.RolePermission),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], RolePermissionsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Delete)('role-permissions/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a role-permission link by its own id' }),
    (0, swagger_1.ApiParam)({ name: 'id', example: 'a1b2c3d4-...' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], RolePermissionsController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)('roles/:roleId/permissions'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all permissions assigned to a role' }),
    (0, swagger_1.ApiParam)({ name: 'roleId', example: 'a1b2c3d4-...' }),
    (0, api_response_wrapper_decorator_1.ApiWrappedResponse)(permission_entity_1.Permission, true),
    __param(0, (0, common_1.Param)('roleId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], RolePermissionsController.prototype, "findByRole", null);
__decorate([
    (0, common_1.Post)('roles/:roleId/permissions'),
    (0, swagger_1.ApiOperation)({ summary: 'Assign one or more permissions to a role (additive)' }),
    (0, swagger_1.ApiParam)({ name: 'roleId', example: 'a1b2c3d4-...' }),
    (0, api_response_wrapper_decorator_1.ApiWrappedResponse)(role_permission_entity_1.RolePermission, true),
    __param(0, (0, common_1.Param)('roleId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, assign_permissions_dto_1.AssignPermissionsDto]),
    __metadata("design:returntype", void 0)
], RolePermissionsController.prototype, "assign", null);
__decorate([
    (0, common_1.Put)('roles/:roleId/permissions'),
    (0, swagger_1.ApiOperation)({ summary: 'Replace all permissions for a role (exact set)' }),
    (0, swagger_1.ApiParam)({ name: 'roleId', example: 'a1b2c3d4-...' }),
    (0, api_response_wrapper_decorator_1.ApiWrappedResponse)(role_permission_entity_1.RolePermission, true),
    __param(0, (0, common_1.Param)('roleId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, replace_permissions_dto_1.ReplacePermissionsDto]),
    __metadata("design:returntype", void 0)
], RolePermissionsController.prototype, "replace", null);
__decorate([
    (0, common_1.Delete)('roles/:roleId/permissions/:permissionId'),
    (0, swagger_1.ApiOperation)({ summary: 'Revoke a single permission from a role' }),
    (0, swagger_1.ApiParam)({ name: 'roleId', example: 'a1b2c3d4-...' }),
    (0, swagger_1.ApiParam)({ name: 'permissionId', example: 'e5f6g7h8-...' }),
    __param(0, (0, common_1.Param)('roleId')),
    __param(1, (0, common_1.Param)('permissionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], RolePermissionsController.prototype, "revoke", null);
__decorate([
    (0, common_1.Get)('permissions/:permissionId/roles'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all roles that have a given permission' }),
    (0, swagger_1.ApiParam)({ name: 'permissionId', example: 'e5f6g7h8-...' }),
    (0, api_response_wrapper_decorator_1.ApiWrappedResponse)(role_entity_1.Role, true),
    __param(0, (0, common_1.Param)('permissionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], RolePermissionsController.prototype, "findByPermission", null);
exports.RolePermissionsController = RolePermissionsController = __decorate([
    (0, swagger_1.ApiTags)('Role Permissions'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [role_permission_service_1.RolePermissionsService])
], RolePermissionsController);
//# sourceMappingURL=role-permission.controller.js.map