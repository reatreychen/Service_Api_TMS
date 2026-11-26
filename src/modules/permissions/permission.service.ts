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
    if (process.env.SKIP_SEED_ON_BOOT === 'true') {
      return;
    }
    await this.cleanupDuplicatePermissions();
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
      { module: 'resources', action: 'read' },
      { module: 'pricing_plans', action: 'read' },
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
      { module: 'resources', action: 'create' },
      { module: 'resources', action: 'update' },
      { module: 'pricing_plans', action: 'create' },
      { module: 'pricing_plans', action: 'update' },
      { module: 'categories', action: 'create' },
      { module: 'categories', action: 'update' },
      { module: 'agents', action: 'read' },
      { module: 'users', action: 'read' },
      { module: 'reports', action: 'read' },
      { module: 'reports', action: 'export' },
      { module: 'audit_logs', action: 'read' },
    ];

    const allPermissions = await this.repo.find();

    for (const role of roles) {
      const existingCount = await this.rolePermRepo.count({ where: { roleId: role.id } });
      if (existingCount > 0) {
        // Role already has configured permissions in DB, do not overwrite admin configurations
        continue;
      }

      const lower = role.name.toLowerCase();

      let permList = userPerms;
      if (lower.includes('admin')) {
        // Assign all permissions for Admin roles in DB
        for (const permission of allPermissions) {
          const alreadyLinked = await this.rolePermRepo.findOne({
            where: { roleId: role.id, permissionId: permission.id },
          });
          if (!alreadyLinked) {
            await this.rolePermRepo.save(this.rolePermRepo.create({ roleId: role.id, permissionId: permission.id }));
          }
        }
        this.cache.delete(role.id);
        continue;
      } else if (lower.includes('manager')) {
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

      { module: 'resources', action: 'create' },
      { module: 'resources', action: 'read' },
      { module: 'resources', action: 'update' },
      { module: 'resources', action: 'delete' },

      { module: 'pricing_plans', action: 'create' },
      { module: 'pricing_plans', action: 'read' },
      { module: 'pricing_plans', action: 'update' },
      { module: 'pricing_plans', action: 'delete' },

      { module: 'audit_logs', action: 'read' },
      { module: 'audit_logs', action: 'export' },

      { module: 'reports', action: 'read' },
      { module: 'reports', action: 'export' },

      { module: 'ticket_comments', action: 'create' },
      { module: 'ticket_comments', action: 'read' },
      { module: 'ticket_comments', action: 'delete' },
    ];

    const existingPermissions = await this.repo.find();
    const existingKeys = new Set(
      existingPermissions.map(
        (p) => `${p.module.trim().toLowerCase()}:${p.action.trim().toLowerCase()}`,
      ),
    );
    const missingPermissions = defaultPermissions.filter(
      (p) => !existingKeys.has(`${p.module.toLowerCase()}:${p.action.toLowerCase()}`),
    );
    if (missingPermissions.length > 0) {
      await this.repo.save(this.repo.create(missingPermissions));
    }
  }

  async create(dto: CreatePermissionDto): Promise<ApiResponse<Permission>> {
    const mod = dto.module.trim().toLowerCase();
    const act = dto.action.trim().toLowerCase();
    const existing = await this.repo
      .createQueryBuilder('p')
      .where('LOWER(p.module) = :mod AND LOWER(p.action) = :act', { mod, act })
      .getOne();

    if (existing) {
      return ResponseHelper.success('Permission already exists', existing);
    }

    const permission = this.repo.create({
      module: dto.module.trim(),
      action: dto.action.trim(),
    });
    const saved = await this.repo.save(permission);
    return ResponseHelper.success('Permission created successfully', saved);
  }

  async findAll(): Promise<ApiResponse<Permission[]>> {
    await this.cleanupDuplicatePermissions();
    const permissions = await this.repo.find({ order: { module: 'ASC', action: 'ASC' } });
    const unique: Permission[] = [];
    const seen = new Set<string>();
    for (const p of permissions) {
      const key = `${p.module.trim().toLowerCase()}:${p.action.trim().toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(p);
      }
    }
    return ResponseHelper.success('Permissions fetched successfully', unique);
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

    const permStrings = links
      .filter((l) => l.permission)
      .map((l) => `${l.permission.module}:${l.permission.action}`);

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
      return [];
    }

    if (!user.roleId) {
      const defaultRole = await this.roleRepo.findOne({ where: { name: 'user' } }) || await this.roleRepo.findOne({ where: { name: 'User' } });
      if (defaultRole) {
        user.roleId = defaultRole.id;
        await this.userRepo.save(user);
        return this.getPermissionsForRole(defaultRole.id);
      }
      return [];
    }

    return this.getPermissionsForRole(user.roleId);
  }

  async cleanupDuplicatePermissions() {
    try {
      const ALIAS_MAP: Record<string, { module: string; action: string }> = {
        'tickets:create_ticket': { module: 'tickets', action: 'create' },
        'tickets:delete_ticket': { module: 'tickets', action: 'delete' },
        'tickets:update_ticket': { module: 'tickets', action: 'update' },
        'tickets:view_tickets': { module: 'tickets', action: 'read' },
        'knowledge_base:view_articles': { module: 'knowledge_base', action: 'read' },
      };
      const INVALID_KEYS = ['read:read', 'read_module_permission:read_data'];

      const allPerms = await this.repo.find();
      const permByKey = new Map<string, Permission>();
      for (const p of allPerms) {
        const key = `${p.module.trim().toLowerCase()}:${p.action.trim().toLowerCase()}`;
        if (!permByKey.has(key)) {
          permByKey.set(key, p);
        }
      }

      // 1. Remap alias permissions to canonical
      for (const [legacyKey, target] of Object.entries(ALIAS_MAP)) {
        const legacyPerm = permByKey.get(legacyKey);
        const targetKey = `${target.module}:${target.action}`;
        let canonicalPerm = permByKey.get(targetKey);

        if (legacyPerm) {
          if (!canonicalPerm) {
            canonicalPerm = await this.repo.save(this.repo.create(target));
            permByKey.set(targetKey, canonicalPerm);
          }

          const links = await this.rolePermRepo.find({ where: { permissionId: legacyPerm.id } });
          for (const link of links) {
            const exists = await this.rolePermRepo.findOne({
              where: { roleId: link.roleId, permissionId: canonicalPerm.id },
            });
            if (!exists) {
              await this.rolePermRepo.save(
                this.rolePermRepo.create({ roleId: link.roleId, permissionId: canonicalPerm.id }),
              );
            }
          }

          await this.rolePermRepo.delete({ permissionId: legacyPerm.id });
          await this.repo.delete({ id: legacyPerm.id });
          permByKey.delete(legacyKey);
        }
      }

      // 2. Remove invalid junk modules
      for (const invKey of INVALID_KEYS) {
        const invPerm = permByKey.get(invKey);
        if (invPerm) {
          await this.rolePermRepo.delete({ permissionId: invPerm.id });
          await this.repo.delete({ id: invPerm.id });
          permByKey.delete(invKey);
        }
      }

      // 3. Cleanup exact string duplicates
      const refreshedPerms = await this.repo.find();
      const seen = new Map<string, Permission>();
      const duplicateIds: string[] = [];

      for (const p of refreshedPerms) {
        const key = `${p.module.trim().toLowerCase()}:${p.action.trim().toLowerCase()}`;
        if (seen.has(key)) {
          duplicateIds.push(p.id);
        } else {
          seen.set(key, p);
        }
      }

      if (duplicateIds.length > 0) {
        for (const dupId of duplicateIds) {
          const dupPerm = refreshedPerms.find((p) => p.id === dupId);
          if (!dupPerm) continue;
          const key = `${dupPerm.module.trim().toLowerCase()}:${dupPerm.action.trim().toLowerCase()}`;
          const keeper = seen.get(key);
          if (keeper && keeper.id !== dupId) {
            const roleLinks = await this.rolePermRepo.find({ where: { permissionId: dupId } });
            for (const link of roleLinks) {
              const keeperLinkExists = await this.rolePermRepo.findOne({
                where: { roleId: link.roleId, permissionId: keeper.id },
              });
              if (!keeperLinkExists) {
                await this.rolePermRepo.save(
                  this.rolePermRepo.create({ roleId: link.roleId, permissionId: keeper.id }),
                );
              }
            }
          }
        }

        await this.rolePermRepo
          .createQueryBuilder()
          .delete()
          .where('permissionId IN (:...ids)', { ids: duplicateIds })
          .execute();

        await this.repo
          .createQueryBuilder()
          .delete()
          .where('id IN (:...ids)', { ids: duplicateIds })
          .execute();

        console.log(`Cleaned up ${duplicateIds.length} duplicate permission records.`);
      }
    } catch (e) {
      console.error('Failed to cleanup duplicate permissions:', e);
    }
  }
}
