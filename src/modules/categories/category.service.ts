import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { QueryCategoryDto } from './dto/query-category.dto';
import {DepartmentService} from "../departments/department.service";
import {ApiResponse} from "../../comon/interfaces/api-response.interface";
import {ResponseHelper} from "../../comon/helpers/response.helper";

interface PaginatedCategories {
  data: Category[];
  meta: Record<string, number>;
}

@Injectable()
export class CategoriesService {
  constructor(
      @InjectRepository(Category)
      private readonly categoryRepo: Repository<Category>,
      private readonly departmentsService: DepartmentService,
  ) {}

  async create(dto: CreateCategoryDto): Promise<ApiResponse<Category>> {
    if (dto.department_id) {
      await this.departmentsService.assertExists(dto.department_id);
      await this.assertNameUniqueInDepartment(dto.name, dto.department_id);
    }

    const category = this.categoryRepo.create(dto);
    const saved = await this.categoryRepo.save(category);

    return ResponseHelper.success('Category created successfully', saved);
  }

  async findAll(
      query: QueryCategoryDto,
  ): Promise<ApiResponse<PaginatedCategories>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const qb = this.categoryRepo
        .createQueryBuilder('category')
        .leftJoinAndSelect('category.department', 'department')
        .loadRelationCountAndMap('category.itemCount', 'category.tickets')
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

    const result: PaginatedCategories = {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };

    return ResponseHelper.success('Categories fetched successfully', result);
  }

  async findOne(id: string): Promise<ApiResponse<Category>> {
    const category = await this.findEntity(id);
    return ResponseHelper.success('Category fetched successfully', category);
  }

  async update(
      id: string,
      dto: UpdateCategoryDto,
  ): Promise<ApiResponse<Category>> {
    const category = await this.findEntity(id);

    if (dto.department_id !== undefined) {
      if (dto.department_id) {
        await this.departmentsService.assertExists(dto.department_id);
        category.department = { id: dto.department_id } as any;
        category.department_id = dto.department_id;
      } else {
        category.department = null;
        category.department_id = null;
      }
    }

    const targetDeptId = dto.department_id !== undefined ? dto.department_id : category.department_id;

    if ((dto.name || dto.department_id !== undefined) && targetDeptId) {
      await this.assertNameUniqueInDepartment(
          dto.name ?? category.name,
          targetDeptId,
          id,
      );
    }

    if (dto.name) {
      category.name = dto.name;
    }

    const saved = await this.categoryRepo.save(category);

    return ResponseHelper.success('Category updated successfully', saved);
  }

  async remove(id: string): Promise<ApiResponse<Category>> {
    const category = await this.categoryRepo.findOne({
      where: { id },
      relations: ['tickets'],
    });

    if (!category) {
      throw new NotFoundException(`Category with id "${id}" not found`);
    }

    // Safely unlink tickets assigned to this category before deleting
    if (category.tickets?.length) {
      await this.categoryRepo.manager.query(
        'UPDATE tickets SET category_id = NULL WHERE category_id = $1',
        [id],
      );
    }

    const snapshot = { ...category };
    await this.categoryRepo.remove(category);

    return ResponseHelper.success('Category deleted successfully', snapshot);
  }

  /**
   * Public on purpose: other modules (e.g. Tickets) need to verify a
   * category_id before writing a row that references it, without dealing
   * with the ApiResponse envelope that findOne() returns.
   */
  async assertExists(id: string): Promise<void> {
    const exists = await this.categoryRepo.exist({ where: { id } });
    if (!exists) {
      throw new NotFoundException(`Category with id "${id}" not found`);
    }
  }

  /**
   * Internal raw fetch — used by update()/remove() which need the plain
   * entity, not the ApiResponse envelope. The public findOne() wraps this.
   */
  private async findEntity(id: string): Promise<Category> {
    const category = await this.categoryRepo.findOne({
      where: { id },
      relations: ['department'],
    });

    if (!category) {
      throw new NotFoundException(`Category with id "${id}" not found`);
    }

    return category;
  }

  private async assertNameUniqueInDepartment(
      name: string,
      departmentId: string,
      excludeId?: string,
  ): Promise<void> {
    const qb = this.categoryRepo
        .createQueryBuilder('category')
        .where('category.name = :name', { name })
        .andWhere('category.department_id = :departmentId', { departmentId });

    if (excludeId) {
      qb.andWhere('category.id != :excludeId', { excludeId });
    }

    const existing = await qb.getOne();

    if (existing) {
      throw new ConflictException(
          `Category "${name}" already exists in this department`,
      );
    }
  }
}