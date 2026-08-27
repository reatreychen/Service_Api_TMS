import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolePermission } from './entities/role-permission.entity';
import {RolePermissionsController} from "./role-permission.controller";
import {RolePermissionsService} from "./role-permission.service";
import {Role} from "../roles/entities/role.entity";
import {Permission} from "../permissions/entities/permission.entity";
import {PermissionModule} from "../permissions/permission.module";
@Module({
  imports: [TypeOrmModule.forFeature([RolePermission, Role, Permission]), PermissionModule],
  controllers: [RolePermissionsController],
  providers: [RolePermissionsService],
  exports: [RolePermissionsService, TypeOrmModule],
})
export class RolePermissionModule {}
