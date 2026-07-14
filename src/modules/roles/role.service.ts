import {ConflictException, Injectable, NotFoundException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import {ApiResponse} from "../../comon/interfaces/api-response.interface";
import {ResponseHelper} from "../../comon/helpers/response.helper";

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private readonly repo: Repository<Role>,
  ) {}

  async create(dto: CreateRoleDto) : Promise<ApiResponse<Role>> {
    const existing = await this.repo.findOne({where: {name: dto.name}});
    if(existing) {
        throw new ConflictException(`Role with this name already exists ${dto.name}}`);
    }

    const role = this.repo.create(dto);
    const saved = await this.repo.save(role);
    return ResponseHelper.success('Role created successfully', saved);
  }

  async findAll(): Promise<ApiResponse<Role[]>> {
    const role = await this.repo.find();
    return ResponseHelper.success('Roles fetched successfully', role);
  }

  async findOne(id: string): Promise<ApiResponse<Role>> {
    const role = await this.repo.findOne({where: {id: id}});
    if (!role) {
      throw new NotFoundException(`Role with id ${id} not found`);
    }
    return ResponseHelper.success('Role fetched successfully', role);
  }

  async update(id: string, dto: UpdateRoleDto)  : Promise<ApiResponse<Role>> {
    const role = await  this.repo.findOne({where: {id: id}});
    if(!role) {
      throw new NotFoundException(`Role with this name already exists ${dto.name}}`);
    }
    if (dto.name && dto.name !== role.name) {
      const existing = await this.repo.findOne({ where: { name: dto.name } });
      if (existing) {
        throw new ConflictException('Role with this name already exists');
      }
    }

    Object.assign(role, dto);

    const saved = await this.repo.save(role);

    return ResponseHelper.success('Role updated successfully', saved);
  }

  async remove(id: string): Promise<ApiResponse<null>> {
    const role = await this.repo.findOne({ where: { id } });
    if (!role) {
      throw new NotFoundException(`Role with id ${id} not found`);
    }

    await this.repo.remove(role);
    return ResponseHelper.success('Role deleted successfully', null);
  }
}
