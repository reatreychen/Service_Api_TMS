import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { QueryCategoryDto } from './dto/query-category.dto';
import { Category } from './entities/category.entity';
import {JwtAuthGuard} from "../auth/guards/jwt-auth.guard";
import {CategoriesService} from "./category.service";
import {RequirePermissions} from "../auth/guards/require-permission.guard";
import {CategoryResponseDto} from "./dto/category-response.dto";
import {CategoryListResponseDto} from "./dto/category-list-response.dto";
import {ApiResponse} from "../../comon/interfaces/api-response.interface";

// ── Public controller (no auth) ──────────────────────────────────────────────
@ApiTags('Categories')
@Controller('categories')
export class CategoriesPublicController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get('public')
  @ApiOperation({ summary: 'List all categories publicly (no auth required)' })
  @ApiOkResponse({ description: 'List of categories', type: CategoryListResponseDto })
  async findAllPublic(@Query() query: QueryCategoryDto) {
    return await this.categoriesService.findAll(query);
  }
}

// ── Authenticated controller ─────────────────────────────────────────────────
@ApiTags('Categories')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid access token' })
@ApiForbiddenResponse({ description: 'User lacks the required permission' })
@UseGuards(JwtAuthGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  @RequirePermissions('categories:create')
  @ApiOperation({ summary: 'Create a new category' })
  @ApiCreatedResponse({
    description: 'Category created successfully',
    type: CategoryResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Department not found' })
  @ApiConflictResponse({
    description: 'Category name already exists in this department',
  })
  async create(@Body() dto: CreateCategoryDto): Promise<ApiResponse<Category>> {
    return await this.categoriesService.create(dto);
  }

  @Get()
  @RequirePermissions('categories:read')
  @ApiOperation({ summary: 'List categories (paginated, filterable, searchable)' })
  @ApiOkResponse({
    description: 'Paginated list of categories',
    type: CategoryListResponseDto,
  })
  async findAll(@Query() query: QueryCategoryDto) {
    return await this.categoriesService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions('categories:read')
  @ApiOperation({ summary: 'Get a category by ID' })
  @ApiParam({ name: 'id', description: 'Category UUID' })
  @ApiOkResponse({ description: 'Category found', type: CategoryResponseDto })
  @ApiNotFoundResponse({ description: 'Category not found' })
  async findOne(
      @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ApiResponse<Category>> {
    return await this.categoriesService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('categories:update')
  @ApiOperation({ summary: 'Update a category' })
  @ApiParam({ name: 'id', description: 'Category UUID' })
  @ApiOkResponse({ description: 'Category updated', type: CategoryResponseDto })
  @ApiNotFoundResponse({ description: 'Category or department not found' })
  @ApiConflictResponse({
    description: 'Category name already exists in this department',
  })
  async update(
      @Param('id', ParseUUIDPipe) id: string,
      @Body() dto: UpdateCategoryDto,
  ): Promise<ApiResponse<Category>> {
    return await this.categoriesService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('categories:delete')
  @ApiOperation({ summary: 'Delete a category' })
  @ApiParam({ name: 'id', description: 'Category UUID' })
  @ApiOkResponse({ description: 'Category deleted', type: CategoryResponseDto })
  @ApiNotFoundResponse({ description: 'Category not found' })
  @ApiConflictResponse({
    description: 'Category has tickets assigned and cannot be deleted',
  })
  async remove(
      @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ApiResponse<Category>> {
    return await this.categoriesService.remove(id);
  }
}