import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import {CategoriesController} from "./category.controller";
import {CategoriesService} from "./category.service";
import {DepartmentModule} from "../departments/department.module";
@Module({
  imports: [TypeOrmModule.forFeature([Category]), DepartmentModule],
  controllers: [CategoriesController],
  providers: [CategoriesService],
  exports: [CategoriesService,TypeOrmModule],
})
export class CategoryModule {}
