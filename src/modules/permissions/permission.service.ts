import {ConflictException, Injectable, NotFoundException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './entities/permission.entity';
import { Role } from '../roles/entities/role.entity';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import {ApiResponse} from "../../comon/interfaces/api-response.interface";
import {ResponseHelper} from "../../comon/helpers/response.helper";

@Injectable()
export class PermissionService {
  private readonly cache = new Map<string, string[]>();
  constructor(
    @InjectRepository(Permission)
    private readonly repo: Repository<Permission>,
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
  ) {}

  async create(dto: CreatePermissionDto):Promise<ApiResponse<Permission>> {
    const existing = await this.repo.findOne({
        where: { module: dto.module, action: dto.action },
    })

    if (existing) {
      throw new ConflictException(`Permission with module '${dto.module}' and action '${dto.action}' already exists`);
    }

    const permission = this.repo.create(dto);
    const saved = await this.repo.save(permission);
    return ResponseHelper.success('Permission created successfully', saved);
  }

  async findAll():Promise<ApiResponse<Permission[]>> {
    const permissions = await this.repo.find();
    return ResponseHelper.success('Permissions fetched successfully', permissions);
  }

  async findOne(id: string) : Promise<ApiResponse<Permission>> {
    const permission = await this.repo.findOne({ where: { id } });

    if (!permission) {
        throw new NotFoundException(`Permission with module '${id}' not found`);
    }
    return ResponseHelper.success('Permission fetched successfully', permission);
  }

  async update(id: string, dto: UpdatePermissionDto):Promise<ApiResponse<Permission>> {
    const permission = await this.repo.findOne({ where: { id } });

    if (!permission) {
      throw new NotFoundException(`Permission with module '${id}' not found`);
    }

    const module = dto.module ?? permission.module;
    const action = dto.action ?? permission.action;
    if (module !== permission.module || action !== permission.action) {
      const existing = await this.repo.findOne({
        where: { module, action },
      });
      if (existing) {
        throw new ConflictException(`Permission "${module}:${action}" already exists`);
      }
    }

    Object.assign(permission, dto);
    const saved = await this.repo.save(permission);
    return ResponseHelper.success('Permission updated successfully', saved);
  }

  async remove(id: string): Promise<ApiResponse<Permission>> {
    const permission = await this.repo.findOne({ where: { id } });
    if (!permission) {
      throw new NotFoundException(`Permission with id ${id} not found`);
    }

    const deleted = await this.repo.remove(permission);
    return ResponseHelper.success('Permission deleted successfully', deleted);
  }

  async getPermissionsForRole(roleId: string): Promise<string[]> {
    if (this.cache.has(roleId)) {
      return this.cache.get(roleId)!;
    }

    const role = await this.roleRepo.findOne({ where: { id: roleId } });
    if (role?.name.toLowerCase().includes('admin')) {
      const adminPermissions = ['*'];
      this.cache.set(roleId, adminPermissions);
      return adminPermissions;
    }

    const permissions = await this.repo.find({
      where: {
        rolePermissions: {
          roleId: roleId,
        },
      },
    });

    const permStrings = permissions.map((p) => `${p.module}:${p.action}`);

    this.cache.set(roleId, permStrings);
    return permStrings;
  }

  invalidateRole(roleId: string): void {
    this.cache .delete(roleId);
  }
}
