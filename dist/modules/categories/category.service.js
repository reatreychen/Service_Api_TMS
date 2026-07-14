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
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const category_entity_1 = require("./entities/category.entity");
const department_service_1 = require("../departments/department.service");
const response_helper_1 = require("../../comon/helpers/response.helper");
let CategoriesService = class CategoriesService {
    constructor(categoryRepo, departmentsService) {
        this.categoryRepo = categoryRepo;
        this.departmentsService = departmentsService;
    }
    async create(dto) {
        await this.departmentsService.assertExists(dto.department_id);
        await this.assertNameUniqueInDepartment(dto.name, dto.department_id);
        const category = this.categoryRepo.create(dto);
        const saved = await this.categoryRepo.save(category);
        return response_helper_1.ResponseHelper.success('Category created successfully', saved);
    }
    async findAll(query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const qb = this.categoryRepo
            .createQueryBuilder('category')
            .leftJoinAndSelect('category.department', 'department')
            .orderBy('category.name', 'ASC')
            .skip((page - 1) * limit)
            .take(limit);
        if (query.department_id) {
            qb.andWhere('category.department_id = :departmentId', {
                departmentId: query.department_id,
            });
        }
        if (query.q) {
            qb.andWhere('category.name ILIKE :q', { q: `%${query.q}%` });
        }
        const [data, total] = await qb.getManyAndCount();
        const result = {
            data,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
        return response_helper_1.ResponseHelper.success('Categories fetched successfully', result);
    }
    async findOne(id) {
        const category = await this.findEntity(id);
        return response_helper_1.ResponseHelper.success('Category fetched successfully', category);
    }
    async update(id, dto) {
        const category = await this.findEntity(id);
        if (dto.department_id) {
            await this.departmentsService.assertExists(dto.department_id);
        }
        if (dto.name) {
            await this.assertNameUniqueInDepartment(dto.name, dto.department_id ?? category.department_id, id);
        }
        Object.assign(category, dto);
        const saved = await this.categoryRepo.save(category);
        return response_helper_1.ResponseHelper.success('Category updated successfully', saved);
    }
    async remove(id) {
        const category = await this.categoryRepo.findOne({
            where: { id },
            relations: ['tickets'],
        });
        if (!category) {
            throw new common_1.NotFoundException(`Category with id "${id}" not found`);
        }
        if (category.tickets?.length) {
            throw new common_1.ConflictException('Cannot delete a category that has tickets assigned to it');
        }
        const snapshot = { ...category };
        await this.categoryRepo.remove(category);
        return response_helper_1.ResponseHelper.success('Category deleted successfully', snapshot);
    }
    async assertExists(id) {
        const exists = await this.categoryRepo.exist({ where: { id } });
        if (!exists) {
            throw new common_1.NotFoundException(`Category with id "${id}" not found`);
        }
    }
    async findEntity(id) {
        const category = await this.categoryRepo.findOne({
            where: { id },
            relations: ['department'],
        });
        if (!category) {
            throw new common_1.NotFoundException(`Category with id "${id}" not found`);
        }
        return category;
    }
    async assertNameUniqueInDepartment(name, departmentId, excludeId) {
        const qb = this.categoryRepo
            .createQueryBuilder('category')
            .where('category.name = :name', { name })
            .andWhere('category.department_id = :departmentId', { departmentId });
        if (excludeId) {
            qb.andWhere('category.id != :excludeId', { excludeId });
        }
        const existing = await qb.getOne();
        if (existing) {
            throw new common_1.ConflictException(`Category "${name}" already exists in this department`);
        }
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        department_service_1.DepartmentService])
], CategoriesService);
//# sourceMappingURL=category.service.js.map