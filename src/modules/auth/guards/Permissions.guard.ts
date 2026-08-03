import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {PermissionService} from "../../permissions/permission.service";
import {PERMISSIONS_KEY} from "./require-permission.guard";

/**
 * Checks the @RequirePermissions(...) metadata on a route against the
 * current user's permissions (module:action strings).
 *
 * Assumes JwtAuthGuard has already run and populated request.user with
 * at least { userId, roleId }. Permissions are resolved from roleId through
 * role_permissions -> permissions.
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
            throw new ForbiddenException('No authenticated user on request');
        }

        const roleId = user.roleId ?? user.role_id;
        if (!roleId) {
            throw new ForbiddenException('No role assigned to authenticated user');
        }

        const userPermissions = await this.permissionsService.getPermissionsForRole(roleId);

        const hasAll =
            userPermissions.includes('*') ||
            requiredPermissions.every((perm) => userPermissions.includes(perm));

        if (!hasAll) {
            throw new ForbiddenException(
                `Missing required permission(s): ${requiredPermissions.join(', ')}`,
            );
        }

        return true;
    }
}
