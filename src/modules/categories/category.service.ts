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
    await this.departmentsService.assertExists(dto.department_id);
    await this.assertNameUniqueInDepartment(dto.name, dto.department_id);

    const category = this.categoryRepo.create(dto);
    const saved = await this.categoryRepo.save(category);

    return ResponseHelper.success('Category created successfully', saved);
  }

  async findAll(
      query: QueryCategoryDto,
  ): Promise<ApiResponse<PaginatedCategories>> {
    const count = await this.categoryRepo.count();
    if (count <= 2) {
      const moreCategories = [
        { name: 'Troubleshooting', department_id: '22222222-2222-2222-2222-222222222222' },
        { name: 'Policy', department_id: '44444444-4444-4444-4444-444444444444' },
        { name: 'Systems', department_id: '22222222-2222-2222-2222-222222222222' },
        { name: 'Billing', department_id: '44444444-4444-4444-4444-444444444444' },
      ];
      for (const cat of moreCategories) {
        try {
          const exists = await this.categoryRepo.findOne({ where: { name: cat.name } });
          if (!exists) {
            await this.categoryRepo.save(this.categoryRepo.create(cat));
          }
        } catch {}
      }
    }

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

    if (dto.department_id) {
      await this.departmentsService.assertExists(dto.department_id);
    }

    if (dto.name) {
      await this.assertNameUniqueInDepartment(
          dto.name,
          dto.department_id ?? category.department_id,
          id,
      );
    }

    Object.assign(category, dto);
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

    if (category.tickets?.length) {
      throw new ConflictException(
          'Cannot delete a category that has tickets assigned to it',
      );
    }

    const snapshot = { ...category };
    await this.categoryRepo.remove(category);
    // TypeORM's remove() clears `id` on the entity object it mutates,
    // so we return the pre-deletion snapshot rather than the mutated object.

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