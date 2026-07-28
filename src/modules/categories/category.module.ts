import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import {CategoriesController, CategoriesPublicController} from "./category.controller";
import {CategoriesService} from "./category.service";
import {DepartmentModule} from "../departments/department.module";
@Module({
  imports: [TypeOrmModule.forFeature([Category]), DepartmentModule],
  controllers: [CategoriesPublicController, CategoriesController],
  providers: [CategoriesService],
  exports: [CategoriesService,TypeOrmModule],
})
export class CategoryModule {}
