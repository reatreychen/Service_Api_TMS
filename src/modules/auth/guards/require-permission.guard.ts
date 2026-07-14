import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';

/**
 * Attach one or more required permissions to a route handler.
 * Permission strings follow the "module:action" convention, e.g. "categories:create".
 *
 * @example
 * @RequirePermissions('categories:create')
 * @Post()
 * create() { ... }
 */
export const RequirePermissions = (...permissions: string[]) =>
    SetMetadata(PERMISSIONS_KEY, permissions);