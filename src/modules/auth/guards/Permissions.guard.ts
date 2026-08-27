import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PermissionService } from "../../permissions/permission.service";
import { PERMISSIONS_KEY } from "./require-permission.guard";

/**
 * Checks the @RequirePermissions(...) metadata on a route against the
 * current user's permissions (module:action strings).
 *
 * Assumes JwtAuthGuard has already run and populated request.user with
 * at least { userId, roleId }. Permissions are resolved from roleId through
 * role_permissions -> permissions.
 *
 * If roleId is missing from the JWT (stale token), falls back to looking up
 * the user's current role from the database via userId.
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permissionsService: PermissionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // No @RequirePermissions decorator on this route -> allow through.
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException("No authenticated user on request");
    }

    const roleId = user.roleId ?? user.role_id;

    // Resolve permissions: use roleId from JWT if present,
    // otherwise fall back to a fresh DB lookup using userId
    // (this handles stale tokens issued before a role was assigned).
    let userPermissions: string[];
    if (roleId) {
      userPermissions =
        await this.permissionsService.getPermissionsForRole(roleId);
    } else {
      const userId = user.userId ?? user.id ?? user.sub;
      if (!userId) {
        throw new ForbiddenException("No role or user ID found on request");
      }
      userPermissions =
        await this.permissionsService.getPermissionsForUser(userId);
    }

    const hasAll =
      userPermissions.includes("*") ||
      requiredPermissions.every((perm) => userPermissions.includes(perm));

    if (!hasAll) {
      throw new ForbiddenException(
        `Missing required permission(s): ${requiredPermissions.join(", ")}`,
      );
    }

    return true;
  }
}
