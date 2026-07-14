import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { CreateRolePermissionDto } from './dto/create-role-permission.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { ReplacePermissionsDto } from './dto/replace-permissions.dto';
import { RolePermission } from './entities/role-permission.entity';
import { Permission } from '../permissions/entities/permission.entity';
import { Role } from '../roles/entities/role.entity';
import {RolePermissionsService} from "./role-permission.service";
import {ApiWrappedResponse} from "../../comon/decorators/api-response-wrapper.decorator";

@ApiTags('Role Permissions')
@Controller()
export class RolePermissionsController {
  constructor(private readonly rolePermissionsService: RolePermissionsService) {}

  @Post('role-permissions')
  @ApiOperation({ summary: 'Create a single role-permission link' })
  @ApiWrappedResponse(RolePermission)
  create(@Body() dto: CreateRolePermissionDto) {
    return this.rolePermissionsService.create(dto);
  }

  @Get('role-permissions')
  @ApiOperation({ summary: 'Get all role-permission links' })
  @ApiWrappedResponse(RolePermission, true)
  findAll() {
    return this.rolePermissionsService.findAll();
  }

  @Get('role-permissions/:id')
  @ApiOperation({ summary: 'Get a role-permission link by its own id' })
  @ApiParam({ name: 'id', example: 'a1b2c3d4-...' })
  @ApiWrappedResponse(RolePermission)
  findOne(@Param('id') id: string) {
    return this.rolePermissionsService.findOne(id);
  }

  @Delete('role-permissions/:id')
  @ApiOperation({ summary: 'Delete a role-permission link by its own id' })
  @ApiParam({ name: 'id', example: 'a1b2c3d4-...' })
  remove(@Param('id') id: string) {
    return this.rolePermissionsService.remove(id);
  }

  @Get('roles/:roleId/permissions')
  @ApiOperation({ summary: 'Get all permissions assigned to a role' })
  @ApiParam({ name: 'roleId', example: 'a1b2c3d4-...' })
  @ApiWrappedResponse(Permission, true)
  findByRole(@Param('roleId') roleId: string) {
    return this.rolePermissionsService.findByRole(roleId);
  }

  @Post('roles/:roleId/permissions')
  @ApiOperation({ summary: 'Assign one or more permissions to a role (additive)' })
  @ApiParam({ name: 'roleId', example: 'a1b2c3d4-...' })
  @ApiWrappedResponse(RolePermission, true)
  assign(@Param('roleId') roleId: string, @Body() dto: AssignPermissionsDto) {
    return this.rolePermissionsService.assign(roleId, dto);
  }

  @Put('roles/:roleId/permissions')
  @ApiOperation({ summary: 'Replace all permissions for a role (exact set)' })
  @ApiParam({ name: 'roleId', example: 'a1b2c3d4-...' })
  @ApiWrappedResponse(RolePermission, true)
  replace(@Param('roleId') roleId: string, @Body() dto: ReplacePermissionsDto) {
    return this.rolePermissionsService.replace(roleId, dto);
  }

  @Delete('roles/:roleId/permissions/:permissionId')
  @ApiOperation({ summary: 'Revoke a single permission from a role' })
  @ApiParam({ name: 'roleId', example: 'a1b2c3d4-...' })
  @ApiParam({ name: 'permissionId', example: 'e5f6g7h8-...' })
  revoke(
      @Param('roleId') roleId: string,
      @Param('permissionId') permissionId: string,
  ) {
    return this.rolePermissionsService.revoke(roleId, permissionId);
  }

  @Get('permissions/:permissionId/roles')
  @ApiOperation({ summary: 'Get all roles that have a given permission' })
  @ApiParam({ name: 'permissionId', example: 'e5f6g7h8-...' })
  @ApiWrappedResponse(Role, true)
  findByPermission(@Param('permissionId') permissionId: string) {
    return this.rolePermissionsService.findByPermission(permissionId);
  }
}