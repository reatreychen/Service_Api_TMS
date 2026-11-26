import {ConflictException, Injectable, NotFoundException, OnModuleInit} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import {ApiResponse} from "../../comon/interfaces/api-response.interface";
import {ResponseHelper} from "../../comon/helpers/response.helper";

@Injectable()
export class RoleService implements OnModuleInit {
  constructor(
    @InjectRepository(Role)
    private readonly repo: Repository<Role>,
  ) {}

  async onModuleInit() {
    if (process.env.SKIP_SEED_ON_BOOT === 'true') {
      return;
    }
    const count = await this.repo.count();
    if (count === 0) {
      const defaultRoles = [
        { name: 'Super Admin', description: 'Full access to all modules and security settings' },
        { name: 'Support Manager', description: 'Manages support tickets, assignments, and agent workflows' },
        { name: 'Senior Agent', description: 'Handles complex customer support requests and escalations' },
        { name: 'Junior Agent', description: 'Handles standard support tickets and customer communications' },
        { name: 'User', description: 'End user role with permission to submit and view own tickets' },
      ];
      const entities = this.repo.create(defaultRoles);
      await this.repo.save(entities);
    }
  }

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
