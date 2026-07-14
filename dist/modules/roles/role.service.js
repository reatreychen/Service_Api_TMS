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
exports.RoleService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const role_entity_1 = require("./entities/role.entity");
const response_helper_1 = require("../../comon/helpers/response.helper");
let RoleService = class RoleService {
    constructor(repo) {
        this.repo = repo;
    }
    async create(dto) {
        const existing = await this.repo.findOne({ where: { name: dto.name } });
        if (existing) {
            throw new common_1.ConflictException(`Role with this name already exists ${dto.name}}`);
        }
        const role = this.repo.create(dto);
        const saved = await this.repo.save(role);
        return response_helper_1.ResponseHelper.success('Role created successfully', saved);
    }
    async findAll() {
        const role = await this.repo.find();
        return response_helper_1.ResponseHelper.success('Roles fetched successfully', role);
    }
    async findOne(id) {
        const role = await this.repo.findOne({ where: { id: id } });
        if (!role) {
            throw new common_1.NotFoundException(`Role with id ${id} not found`);
        }
        return response_helper_1.ResponseHelper.success('Role fetched successfully', role);
    }
    async update(id, dto) {
        const role = await this.repo.findOne({ where: { id: id } });
        if (!role) {
            throw new common_1.NotFoundException(`Role with this name already exists ${dto.name}}`);
        }
        if (dto.name && dto.name !== role.name) {
            const existing = await this.repo.findOne({ where: { name: dto.name } });
            if (existing) {
                throw new common_1.ConflictException('Role with this name already exists');
            }
        }
        Object.assign(role, dto);
        const saved = await this.repo.save(role);
        return response_helper_1.ResponseHelper.success('Role updated successfully', saved);
    }
    async remove(id) {
        const role = await this.repo.findOne({ where: { id } });
        if (!role) {
            throw new common_1.NotFoundException(`Role with id ${id} not found`);
        }
        await this.repo.remove(role);
        return response_helper_1.ResponseHelper.success('Role deleted successfully', null);
    }
};
exports.RoleService = RoleService;
exports.RoleService = RoleService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(role_entity_1.Role)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], RoleService);
//# sourceMappingURL=role.service.js.map