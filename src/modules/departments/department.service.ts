import {ConflictException, Injectable, NotFoundException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from './entities/department.entity';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import {ApiResponse} from "../../comon/interfaces/api-response.interface";
import {ResponseHelper} from "../../comon/helpers/response.helper";

@Injectable()
export class DepartmentService {
  constructor(
    @InjectRepository(Department)
    private readonly repo: Repository<Department>,
  ) {}

  async create(dto: CreateDepartmentDto):Promise<ApiResponse<Department>> {
    const existing = await this.repo.findOne({
      where : {name : dto.name},
    })
    if(existing) {
      throw new ConflictException(`Department with this name already exists ${dto.name}`);
    }

    const department = this.repo.create(dto);
    const saved = await this.repo.save(department);

    return ResponseHelper.success('Department created successfully', saved);
  }

  async findAll() : Promise<ApiResponse<Department[]>> {
    const departments = await this.repo.find({
      relations: ['categories', 'users'],
      order: { name: 'ASC' },
    });
    return ResponseHelper.success('Departments fetched successfully', departments);
  }

  async findOne(id: string) : Promise<ApiResponse<Department>> {
    const department = await this.repo.findOne({
      where: { id },
      relations: ['categories', 'users'],
    });

    if(!department) {
      throw new NotFoundException(`Department with this name already exists ${id}`);
    }

    return ResponseHelper.success('Department fetched successfully', department);
  }

  async update(id: string, dto: UpdateDepartmentDto):Promise<ApiResponse<Department>> {
    const departments = await this.repo.findOne({where: {id}});
    if(!departments) {
      throw new NotFoundException(`Department with this name already exists ${id}`);
    }
    if(dto.name && dto.name !== departments.name) {
      const existing = await this.repo.findOne({
        where: { name: dto.name },
      });
      if (existing) {
        throw new ConflictException('Department with this name already exists');
      }
    }

    Object.assign(departments, dto);
    const saved = await this.repo.save(departments);
    return ResponseHelper.success('Department updated successfully', saved);
  }

  async remove(id: string): Promise<ApiResponse<null>> {
    const department = await this.repo.findOne({ where: { id } });
    if (!department) {
      throw new NotFoundException(`Department with id ${id} not found`);
    }

    await this.repo.remove(department);
    return ResponseHelper.success('Department deleted successfully', null);
  }

  async assertExists(departmentId: string): Promise<void> {
    const exists = await this.repo.exist({
      where: { id: departmentId },
    });

    if (!exists) {
      throw new NotFoundException(
          `Department with id "${departmentId}" not found`,
      );
    }
  }
}
