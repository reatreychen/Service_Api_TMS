import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { Permission } from './entities/permission.entity';
import {PermissionService} from "./permission.service";
import {ApiWrappedResponse} from "../../comon/decorators/api-response-wrapper.decorator";

@ApiTags('Permissions')
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new permission' })
  @ApiWrappedResponse(Permission)
  async create(@Body() dto: CreatePermissionDto) {
    return await this.permissionsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all permissions' })
  @ApiWrappedResponse(Permission, true)
  async findAll() {
    return await this.permissionsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a permission by id' })
  @ApiParam({ name: 'id', example: 'a1b2c3d4-...' })
  @ApiWrappedResponse(Permission)
  async findOne(@Param('id') id: string) {
    return await this.permissionsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a permission' })
  @ApiParam({ name: 'id', example: 'a1b2c3d4-...' })
  @ApiWrappedResponse(Permission)
  async update(@Param('id') id: string, @Body() dto: UpdatePermissionDto) {
    return await this.permissionsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a permission' })
  @ApiParam({ name: 'id', example: 'a1b2c3d4-...' })
  async remove(@Param('id') id: string) {
    return await this.permissionsService.remove(id);
  }
}