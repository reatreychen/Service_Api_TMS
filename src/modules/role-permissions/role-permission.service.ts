import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { RolePermission } from './entities/role-permission.entity';
import { Role } from '../roles/entities/role.entity';
import { Permission } from '../permissions/entities/permission.entity';
import { CreateRolePermissionDto } from './dto/create-role-permission.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { ReplacePermissionsDto } from './dto/replace-permissions.dto';
import {ApiResponse} from "../../comon/interfaces/api-response.interface";
import {ResponseHelper} from "../../comon/helpers/response.helper";
import {PermissionService} from "../permissions/permission.service";

@Injectable()
export class RolePermissionsService {
  constructor(
      @InjectRepository(RolePermission)
      private readonly rolePermissionRepo: Repository<RolePermission>,
      @InjectRepository(Role)
      private readonly roleRepo: Repository<Role>,
      @InjectRepository(Permission)
      private readonly permissionRepo: Repository<Permission>,
      private readonly permissionService: PermissionService,
  ) {}

  private async ensureRoleExists(roleId: string): Promise<Role> {
    const role = await this.roleRepo.findOne({ where: { id: roleId } });
    if (!role) {
      throw new NotFoundException(`Role with id ${roleId} not found`);
    }
    return role;
  }

  private async ensurePermissionExists(permissionId: string): Promise<Permission> {
    const permission = await this.permissionRepo.findOne({
      where: { id: permissionId },
    });
    if (!permission) {
      throw new NotFoundException(`Permission with id ${permissionId} not found`);
    }
    return permission;
  }

  /** Create a single role-permission link */
  async create(dto: CreateRolePermissionDto): Promise<ApiResponse<RolePermission>> {
    await this.ensureRoleExists(dto.roleId);
    await this.ensurePermissionExists(dto.permissionId);

    const existing = await this.rolePermissionRepo.findOne({
      where: { roleId: dto.roleId, permissionId: dto.permissionId },
    });
    if (existing) {
      throw new ConflictException('This permission is already assigned to the role');
    }

    const rolePermission = this.rolePermissionRepo.create(dto);
    const saved = await this.rolePermissionRepo.save(rolePermission);

    return ResponseHelper.success('Permission assigned to role successfully', saved);
  }

  /** List all role-permission links */
  async findAll(): Promise<ApiResponse<RolePermission[]>> {
    const links = await this.rolePermissionRepo.find({
      relations: ['role', 'permission'],
    });
    return ResponseHelper.success('Role permissions fetched successfully', links);
  }

  /** Get a single role-permission link by its own id */
  async findOne(id: string): Promise<ApiResponse<RolePermission>> {
    const link = await this.rolePermissionRepo.findOne({
      where: { id },
      relations: ['role', 'permission'],
    });
    if (!link) {
      throw new NotFoundException(`Role-permission with id ${id} not found`);
    }
    return ResponseHelper.success('Role permission fetched successfully', link);
  }

  /** Get all permissions assigned to a given role */
  async findByRole(roleId: string): Promise<ApiResponse<Permission[]>> {
    await this.ensureRoleExists(roleId);

    const links = await this.rolePermissionRepo.find({
      where: { roleId },
      relations: ['permission'],
    });

    const permissions = links.map((link) => link.permission);
    return ResponseHelper.success('Role permissions fetched successfully', permissions);
  }

  /** Get all roles that have a given permission */
  async findByPermission(permissionId: string): Promise<ApiResponse<Role[]>> {
    await this.ensurePermissionExists(permissionId);

    const links = await this.rolePermissionRepo.find({
      where: { permissionId },
      relations: ['role'],
    });

    const roles = links.map((link) => link.role);
    return ResponseHelper.success('Roles with this permission fetched successfully', roles);
  }

  /** Additive: assign one or more permissions to a role, skipping duplicates */
  async assign(
      roleId: string,
      dto: AssignPermissionsDto,
  ): Promise<ApiResponse<RolePermission[]>> {
    await this.ensureRoleExists(roleId);

    const permissions = await this.permissionRepo.find({
      where: { id: In(dto.permissionIds) },
    });
    if (permissions.length !== dto.permissionIds.length) {
      throw new NotFoundException('One or more permission IDs are invalid');
    }

    const existingLinks = await this.rolePermissionRepo.find({
      where: { roleId, permissionId: In(dto.permissionIds) },
    });
    const existingPermissionIds = new Set(existingLinks.map((l) => l.permissionId));

    const newLinks = dto.permissionIds
        .filter((id) => !existingPermissionIds.has(id))
        .map((permissionId) => this.rolePermissionRepo.create({ roleId, permissionId }));

    const saved = newLinks.length
        ? await this.rolePermissionRepo.save(newLinks)
        : [];

    this.permissionService.invalidateRole(roleId);
    return ResponseHelper.success('Permissions assigned to role successfully', saved);
  }

  /** Full replace: role ends up with exactly this set of permissions */
  async replace(
      roleId: string,
      dto: ReplacePermissionsDto,
  ): Promise<ApiResponse<RolePermission[]>> {
    await this.ensureRoleExists(roleId);

    if (!dto.permissionIds || dto.permissionIds.length === 0) {
      await this.rolePermissionRepo.delete({ roleId });
      this.permissionService.invalidateRole(roleId);
      return ResponseHelper.success('Role permissions replaced successfully', []);
    }

    const permissions = await this.permissionRepo.find({
      where: { id: In(dto.permissionIds) },
    });
    if (permissions.length !== dto.permissionIds.length) {
      throw new NotFoundException('One or more permission IDs are invalid');
    }

    await this.rolePermissionRepo.delete({ roleId });

    const newLinks = dto.permissionIds.map((permissionId) =>
        this.rolePermissionRepo.create({ roleId, permissionId }),
    );
    const saved = await this.rolePermissionRepo.save(newLinks);

    this.permissionService.invalidateRole(roleId);
    return ResponseHelper.success('Role permissions replaced successfully', saved);
  }

  /** Revoke a single permission from a role */
  async revoke(roleId: string, permissionId: string): Promise<ApiResponse<null>> {
    const link = await this.rolePermissionRepo.findOne({
      where: { roleId, permissionId },
    });
    if (!link) {
      throw new NotFoundException('This permission is not assigned to the role');
    }

    await this.rolePermissionRepo.remove(link);
    this.permissionService.invalidateRole(roleId);
    return ResponseHelper.success('Permission revoked from role successfully', null);
  }

  /** Delete a role-permission link by its own id */
  async remove(id: string): Promise<ApiResponse<null>> {
    const link = await this.rolePermissionRepo.findOne({ where: { id } });
    if (!link) {
      throw new NotFoundException(`Role-permission with id ${id} not found`);
    }

    await this.rolePermissionRepo.remove(link);
    return ResponseHelper.success('Role permission deleted successfully', null);
  }
}