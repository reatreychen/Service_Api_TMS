import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ResourcesService } from './resource.service';
import { CreateResourceDto } from './dto/create-resource.dto';
import { UpdateResourceDto } from './dto/update-resource.dto';

@ApiTags('Resources')
@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Get()
  @ApiOperation({ summary: 'List all resources' })
  async findAll(
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('q') q?: string,
  ) {
    return await this.resourcesService.findAll({ type, status, q });
  }

  @Post()
  @ApiOperation({ summary: 'Create a new resource' })
  async create(@Body() dto: CreateResourceDto) {
    return await this.resourcesService.create(dto);
  }

  @Post('bulk-delete')
  @ApiOperation({ summary: 'Bulk delete resources by IDs' })
  async bulkDelete(@Body('ids') ids: string[]) {
    return await this.resourcesService.bulkRemove(ids);
  }

  @Post('bulk-archive')
  @ApiOperation({ summary: 'Bulk archive resources by IDs' })
  async bulkArchive(@Body('ids') ids: string[]) {
    return await this.resourcesService.bulkArchive(ids);
  }

  @Get('system-status')
  @ApiOperation({ summary: 'Get live system health & operational status' })
  async getSystemStatus() {
    return await this.resourcesService.getSystemStatus();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a resource by ID' })
  async findOne(@Param('id') id: string) {
    return await this.resourcesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a resource by ID' })
  async update(@Param('id') id: string, @Body() dto: UpdateResourceDto) {
    return await this.resourcesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a resource by ID' })
  async remove(@Param('id') id: string) {
    return await this.resourcesService.remove(id);
  }
}
