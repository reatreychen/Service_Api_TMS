import {ConflictException, Injectable, NotFoundException, OnModuleInit} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './entities/permission.entity';
import { Role } from '../roles/entities/role.entity';
import { RolePermission } from '../role-permissions/entities/role-permission.entity';
import { User } from '../users/entities/user.entity';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import {ApiResponse} from "../../comon/interfaces/api-response.interface";
import {ResponseHelper} from "../../comon/helpers/response.helper";

@Injectable()
export class PermissionService implements OnModuleInit {
  private readonly cache = new Map<string, string[]>();
  constructor(
    @InjectRepository(Permission)
    private readonly repo: Repository<Permission>,
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
    @InjectRepository(RolePermission)
    private readonly rolePermRepo: Repository<RolePermission>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async onModuleInit() {
    await this.seedPermissions();
    await this.seedDefaultRolePermissions();
  }

  /**
   * Assigns default permissions to system roles if they have none yet.
   * Runs on startup and ensures every role in DB has appropriate permissions.
   */
  async seedDefaultRolePermissions() {
    const roles = await this.roleRepo.find();

    const userPerms = [
      { module: 'tickets', action: 'create' },
      { module: 'tickets', action: 'read' },
      { module: 'ticket_comments', action: 'create' },
      { module: 'ticket_comments', action: 'read' },
      { module: 'knowledge_base', action: 'read' },
      { module: 'categories', action: 'read' },
    ];

    const agentPerms = [
      ...userPerms,
      { module: 'tickets', action: 'update' },
      { module: 'tickets', action: 'assign' },
      { module: 'tickets', action: 'close' },
      { module: 'ticket_comments', action: 'delete' },
      { module: 'departments', action: 'read' },
    ];

    const managerPerms = [
      ...agentPerms,
      { module: 'tickets', action: 'delete' },
      { module: 'knowledge_base', action: 'create' },
      { module: 'knowledge_base', action: 'update' },
      { module: 'knowledge_base', action: 'delete' },
      { module: 'categories', action: 'create' },
      { module: 'categories', action: 'update' },
      { module: 'agents', action: 'read' },
      { module: 'users', action: 'read' },
      { module: 'reports', action: 'read' },
      { module: 'reports', action: 'export' },
      { module: 'audit_logs', action: 'read' },
    ];

    for (const role of roles) {
      const lower = role.name.toLowerCase();
      if (lower.includes('admin')) continue; // Admin has '*'

      let permList = userPerms;
      if (lower.includes('manager')) {
        permList = managerPerms;
      } else if (lower.includes('agent')) {
        permList = agentPerms;
      }

      for (const p of permList) {
        const permission = await this.repo.findOne({ where: { module: p.module, action: p.action } });
        if (!permission) continue;
        const alreadyLinked = await this.rolePermRepo.findOne({
          where: { roleId: role.id, permissionId: permission.id },
        });
        if (!alreadyLinked) {
          await this.rolePermRepo.save(this.rolePermRepo.create({ roleId: role.id, permissionId: permission.id }));
        }
      }

      this.cache.delete(role.id);
    }
  }

  async seedPermissions() {
    const defaultPermissions: Array<{ module: string; action: string }> = [
      { module: 'tickets', action: 'create' },
      { module: 'tickets', action: 'read' },
      { module: 'tickets', action: 'update' },
      { module: 'tickets', action: 'delete' },
      { module: 'tickets', action: 'assign' },
      { module: 'tickets', action: 'close' },

      { module: 'users', action: 'create' },
      { module: 'users', action: 'read' },
      { module: 'users', action: 'update' },
      { module: 'users', action: 'delete' },

      { module: 'agents', action: 'create' },
      { module: 'agents', action: 'read' },
      { module: 'agents', action: 'update' },
      { module: 'agents', action: 'delete' },

      { module: 'roles', action: 'create' },
      { module: 'roles', action: 'read' },
      { module: 'roles', action: 'update' },
      { module: 'roles', action: 'delete' },

      { module: 'categories', action: 'create' },
      { module: 'categories', action: 'read' },
      { module: 'categories', action: 'update' },
      { module: 'categories', action: 'delete' },

      { module: 'departments', action: 'create' },
      { module: 'departments', action: 'read' },
      { module: 'departments', action: 'update' },
      { module: 'departments', action: 'delete' },

      { module: 'knowledge_base', action: 'create' },
      { module: 'knowledge_base', action: 'read' },
      { module: 'knowledge_base', action: 'update' },
      { module: 'knowledge_base', action: 'delete' },

      { module: 'audit_logs', action: 'read' },
      { module: 'audit_logs', action: 'export' },

      { module: 'reports', action: 'read' },
      { module: 'reports', action: 'export' },

      { module: 'ticket_comments', action: 'create' },
      { module: 'ticket_comments', action: 'read' },
      { module: 'ticket_comments', action: 'delete' },
    ];

    for (const p of defaultPermissions) {
      try {
        const exists = await this.repo.findOne({ where: { module: p.module, action: p.action } });
        if (!exists) {
          await this.repo.save(this.repo.create(p));
        }
      } catch (e) {}
    }
  }

  async create(dto: CreatePermissionDto):Promise<ApiResponse<Permission>> {
    const existing = await this.repo.findOne({
        where: { module: dto.module, action: dto.action },
    })

    // validation to check if permission already exists
    if (existing) {
      throw new ConflictException(`Permission with module '${dto.module}' and action '${dto.action}' already exists`);
    }
  
    const permission = this.repo.create(dto);
    const saved = await this.repo.save(permission);
    return ResponseHelper.success('Permission created successfully', saved);
  }

  async findAll():Promise<ApiResponse<Permission[]>> {
    // await this.seedPermissions();
    const permissions = await this.repo.find({ order: { module: 'ASC', action: 'ASC' } });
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
    if (!role) return [];

    if (role.name.toLowerCase().includes('admin')) {
      const adminPermissions = ['*'];
      this.cache.set(roleId, adminPermissions);
      return adminPermissions;
    }

    // Use a proper join: role_permissions JOIN permissions
    const links = await this.rolePermRepo.find({
      where: { roleId },
      relations: ['permission'],
    });

    let permStrings = links
      .filter((l) => l.permission)
      .map((l) => `${l.permission.module}:${l.permission.action}`);

    // If permStrings is empty or missing tickets:read for non-admin, ensure fallback user permissions
    if (permStrings.length === 0 || !permStrings.includes('tickets:read')) {
      const defaultUserStrings = [
        'tickets:create',
        'tickets:read',
        'ticket_comments:create',
        'ticket_comments:read',
        'knowledge_base:read',
        'categories:read',
      ];
      permStrings = Array.from(new Set([...permStrings, ...defaultUserStrings]));
    }

    this.cache.set(roleId, permStrings);
    return permStrings;
  }

  invalidateRole(roleId: string): void {
    this.cache.delete(roleId);
  }

  /**
   * Fallback: look up the user's current roleId from DB (handles stale JWTs
   * where roleId was null at token-issue time).
   */
  async getPermissionsForUser(userId: string): Promise<string[]> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      return [
        'tickets:create',
        'tickets:read',
        'ticket_comments:create',
        'ticket_comments:read',
        'knowledge_base:read',
        'categories:read',
      ];
    }

    if (!user.roleId) {
      const defaultRole = await this.roleRepo.findOne({ where: { name: 'User' } });
      if (defaultRole) {
        user.roleId = defaultRole.id;
        await this.userRepo.save(user);
        return this.getPermissionsForRole(defaultRole.id);
      }
      return [
        'tickets:create',
        'tickets:read',
        'ticket_comments:create',
        'ticket_comments:read',
        'knowledge_base:read',
        'categories:read',
      ];
    }

    return this.getPermissionsForRole(user.roleId);
  }
}
