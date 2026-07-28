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
exports.PermissionService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const permission_entity_1 = require("./entities/permission.entity");
const response_helper_1 = require("../../comon/helpers/response.helper");
let PermissionService = class PermissionService {
    constructor(repo) {
        this.repo = repo;
        this.cache = new Map();
    }
    async create(dto) {
        const existing = await this.repo.findOne({
            where: { module: dto.module, action: dto.action },
        });
        if (existing) {
            throw new common_1.ConflictException(`Permission with module '${dto.module}' and action '${dto.action}' already exists`);
        }
        const permission = this.repo.create(dto);
        const saved = await this.repo.save(permission);
        return response_helper_1.ResponseHelper.success('Permission created successfully', saved);
    }
    async findAll() {
        const permissions = await this.repo.find();
        return response_helper_1.ResponseHelper.success('Permissions fetched successfully', permissions);
    }
    async findOne(id) {
        const permission = await this.repo.findOne({ where: { id } });
        if (!permission) {
            throw new common_1.NotFoundException(`Permission with module '${id}' not found`);
        }
        return response_helper_1.ResponseHelper.success('Permission fetched successfully', permission);
    }
    async update(id, dto) {
        const permission = await this.repo.findOne({ where: { id } });
        if (!permission) {
            throw new common_1.NotFoundException(`Permission with module '${id}' not found`);
        }
        const module = dto.module ?? permission.module;
        const action = dto.action ?? permission.action;
        if (module !== permission.module || action !== permission.action) {
            const existing = await this.repo.findOne({
                where: { module, action },
            });
            if (existing) {
                throw new common_1.ConflictException(`Permission "${module}:${action}" already exists`);
            }
        }
        Object.assign(permission, dto);
        const saved = await this.repo.save(permission);
        return response_helper_1.ResponseHelper.success('Permission updated successfully', saved);
    }
    async remove(id) {
        const permission = await this.repo.findOne({ where: { id } });
        if (!permission) {
            throw new common_1.NotFoundException(`Permission with id ${id} not found`);
        }
        const deleted = await this.repo.remove(permission);
        return response_helper_1.ResponseHelper.success('Permission deleted successfully', deleted);
    }
    async getPermissionsForRole(roleId) {
        if (this.cache.has(roleId)) {
            return this.cache.get(roleId);
        }
        const role = await this.repo.findOne({
            where: { id: roleId },
            relations: ['rolePermissions', 'rolePermissions.permission'],
        });
        const permissions = role?.rolePermissions?.map((rp) => `${rp.permission.module}:${rp.permission.action}`) ?? [];
        this.cache.set(roleId, permissions);
        return permissions;
    }
    invalidateRole(roleId) {
        this.cache.delete(roleId);
    }
};
exports.PermissionService = PermissionService;
exports.PermissionService = PermissionService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(permission_entity_1.Permission)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], PermissionService);
//# sourceMappingURL=permission.service.js.map