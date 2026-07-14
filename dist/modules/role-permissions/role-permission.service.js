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
exports.RolePermissionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const role_permission_entity_1 = require("./entities/role-permission.entity");
const role_entity_1 = require("../roles/entities/role.entity");
const permission_entity_1 = require("../permissions/entities/permission.entity");
const response_helper_1 = require("../../comon/helpers/response.helper");
let RolePermissionsService = class RolePermissionsService {
    constructor(rolePermissionRepo, roleRepo, permissionRepo) {
        this.rolePermissionRepo = rolePermissionRepo;
        this.roleRepo = roleRepo;
        this.permissionRepo = permissionRepo;
    }
    async ensureRoleExists(roleId) {
        const role = await this.roleRepo.findOne({ where: { id: roleId } });
        if (!role) {
            throw new common_1.NotFoundException(`Role with id ${roleId} not found`);
        }
        return role;
    }
    async ensurePermissionExists(permissionId) {
        const permission = await this.permissionRepo.findOne({
            where: { id: permissionId },
        });
        if (!permission) {
            throw new common_1.NotFoundException(`Permission with id ${permissionId} not found`);
        }
        return permission;
    }
    async create(dto) {
        await this.ensureRoleExists(dto.roleId);
        await this.ensurePermissionExists(dto.permissionId);
        const existing = await this.rolePermissionRepo.findOne({
            where: { roleId: dto.roleId, permissionId: dto.permissionId },
        });
        if (existing) {
            throw new common_1.ConflictException('This permission is already assigned to the role');
        }
        const rolePermission = this.rolePermissionRepo.create(dto);
        const saved = await this.rolePermissionRepo.save(rolePermission);
        return response_helper_1.ResponseHelper.success('Permission assigned to role successfully', saved);
    }
    async findAll() {
        const links = await this.rolePermissionRepo.find({
            relations: ['role', 'permission'],
        });
        return response_helper_1.ResponseHelper.success('Role permissions fetched successfully', links);
    }
    async findOne(id) {
        const link = await this.rolePermissionRepo.findOne({
            where: { id },
            relations: ['role', 'permission'],
        });
        if (!link) {
            throw new common_1.NotFoundException(`Role-permission with id ${id} not found`);
        }
        return response_helper_1.ResponseHelper.success('Role permission fetched successfully', link);
    }
    async findByRole(roleId) {
        await this.ensureRoleExists(roleId);
        const links = await this.rolePermissionRepo.find({
            where: { roleId },
            relations: ['permission'],
        });
        const permissions = links.map((link) => link.permission);
        return response_helper_1.ResponseHelper.success('Role permissions fetched successfully', permissions);
    }
    async findByPermission(permissionId) {
        await this.ensurePermissionExists(permissionId);
        const links = await this.rolePermissionRepo.find({
            where: { permissionId },
            relations: ['role'],
        });
        const roles = links.map((link) => link.role);
        return response_helper_1.ResponseHelper.success('Roles with this permission fetched successfully', roles);
    }
    async assign(roleId, dto) {
        await this.ensureRoleExists(roleId);
        const permissions = await this.permissionRepo.find({
            where: { id: (0, typeorm_2.In)(dto.permissionIds) },
        });
        if (permissions.length !== dto.permissionIds.length) {
            throw new common_1.NotFoundException('One or more permission IDs are invalid');
        }
        const existingLinks = await this.rolePermissionRepo.find({
            where: { roleId, permissionId: (0, typeorm_2.In)(dto.permissionIds) },
        });
        const existingPermissionIds = new Set(existingLinks.map((l) => l.permissionId));
        const newLinks = dto.permissionIds
            .filter((id) => !existingPermissionIds.has(id))
            .map((permissionId) => this.rolePermissionRepo.create({ roleId, permissionId }));
        const saved = newLinks.length
            ? await this.rolePermissionRepo.save(newLinks)
            : [];
        return response_helper_1.ResponseHelper.success('Permissions assigned to role successfully', saved);
    }
    async replace(roleId, dto) {
        await this.ensureRoleExists(roleId);
        const permissions = await this.permissionRepo.find({
            where: { id: (0, typeorm_2.In)(dto.permissionIds) },
        });
        if (permissions.length !== dto.permissionIds.length) {
            throw new common_1.NotFoundException('One or more permission IDs are invalid');
        }
        await this.rolePermissionRepo.delete({ roleId });
        const newLinks = dto.permissionIds.map((permissionId) => this.rolePermissionRepo.create({ roleId, permissionId }));
        const saved = await this.rolePermissionRepo.save(newLinks);
        return response_helper_1.ResponseHelper.success('Role permissions replaced successfully', saved);
    }
    async revoke(roleId, permissionId) {
        const link = await this.rolePermissionRepo.findOne({
            where: { roleId, permissionId },
        });
        if (!link) {
            throw new common_1.NotFoundException('This permission is not assigned to the role');
        }
        await this.rolePermissionRepo.remove(link);
        return response_helper_1.ResponseHelper.success('Permission revoked from role successfully', null);
    }
    async remove(id) {
        const link = await this.rolePermissionRepo.findOne({ where: { id } });
        if (!link) {
            throw new common_1.NotFoundException(`Role-permission with id ${id} not found`);
        }
        await this.rolePermissionRepo.remove(link);
        return response_helper_1.ResponseHelper.success('Role permission deleted successfully', null);
    }
};
exports.RolePermissionsService = RolePermissionsService;
exports.RolePermissionsService = RolePermissionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(role_permission_entity_1.RolePermission)),
    __param(1, (0, typeorm_1.InjectRepository)(role_entity_1.Role)),
    __param(2, (0, typeorm_1.InjectRepository)(permission_entity_1.Permission)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], RolePermissionsService);
//# sourceMappingURL=role-permission.service.js.map