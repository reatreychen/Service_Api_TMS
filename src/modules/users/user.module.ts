
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import {DepartmentModule} from "../departments/department.module";
import {RoleModule} from "../roles/role.module";
import {UsersController} from "./user.controller";
import {UserService} from "./user.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    DepartmentModule,
    RoleModule,
  ],
  controllers: [UsersController],
  providers: [UserService],
  exports: [UserService],
})
export class UsersModule {}