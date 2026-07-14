"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RolePermissionModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const role_permission_entity_1 = require("./entities/role-permission.entity");
const role_permission_controller_1 = require("./role-permission.controller");
const role_permission_service_1 = require("./role-permission.service");
const role_entity_1 = require("../roles/entities/role.entity");
const permission_entity_1 = require("../permissions/entities/permission.entity");
let RolePermissionModule = class RolePermissionModule {
};
exports.RolePermissionModule = RolePermissionModule;
exports.RolePermissionModule = RolePermissionModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([role_permission_entity_1.RolePermission, role_entity_1.Role, permission_entity_1.Permission])],
        controllers: [role_permission_controller_1.RolePermissionsController],
        providers: [role_permission_service_1.RolePermissionsService],
        exports: [role_permission_service_1.RolePermissionsService, typeorm_1.TypeOrmModule],
    })
], RolePermissionModule);
//# sourceMappingURL=role-permission.module.js.map