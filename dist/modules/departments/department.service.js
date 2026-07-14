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
exports.DepartmentService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const department_entity_1 = require("./entities/department.entity");
const response_helper_1 = require("../../comon/helpers/response.helper");
let DepartmentService = class DepartmentService {
    constructor(repo) {
        this.repo = repo;
    }
    async create(dto) {
        const existing = await this.repo.findOne({
            where: { name: dto.name },
        });
        if (existing) {
            throw new common_1.ConflictException(`Department with this name already exists ${dto.name}`);
        }
        const department = this.repo.create(dto);
        const saved = await this.repo.save(department);
        return response_helper_1.ResponseHelper.success('Department created successfully', saved);
    }
    async findAll() {
        const departments = await this.repo.find();
        return response_helper_1.ResponseHelper.success('Departments fetched successfully', departments);
    }
    async findOne(id) {
        const department = await this.repo.findOne({ where: { id } });
        if (!department) {
            throw new common_1.NotFoundException(`Department with this name already exists ${id}`);
        }
        return response_helper_1.ResponseHelper.success('Department fetched successfully', department);
    }
    async update(id, dto) {
        const departments = await this.repo.findOne({ where: { id } });
        if (!departments) {
            throw new common_1.NotFoundException(`Department with this name already exists ${id}`);
        }
        if (dto.name && dto.name !== departments.name) {
            const existing = await this.repo.findOne({
                where: { name: dto.name },
            });
            if (existing) {
                throw new common_1.ConflictException('Department with this name already exists');
            }
        }
        Object.assign(dto, departments);
        const saved = await this.repo.save(dto);
        return response_helper_1.ResponseHelper.success('Department updated successfully', saved);
    }
    async remove(id) {
        const department = await this.repo.findOne({ where: { id } });
        if (!department) {
            throw new common_1.NotFoundException(`Department with id ${id} not found`);
        }
        await this.repo.remove(department);
        return response_helper_1.ResponseHelper.success('Department deleted successfully', null);
    }
    async assertExists(departmentId) {
        const exists = await this.repo.exist({
            where: { id: departmentId },
        });
        if (!exists) {
            throw new common_1.NotFoundException(`Department with id "${departmentId}" not found`);
        }
    }
};
exports.DepartmentService = DepartmentService;
exports.DepartmentService = DepartmentService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(department_entity_1.Department)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], DepartmentService);
//# sourceMappingURL=department.service.js.map