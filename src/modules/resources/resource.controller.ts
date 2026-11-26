import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { ResourcesService } from './resource.service';
import { CreateResourceDto } from './dto/create-resource.dto';
import { UpdateResourceDto } from './dto/update-resource.dto';

@ApiTags('Resources')
@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload resource file or thumbnail image to Cloudinary' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
    }),
  )
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }
    return await this.resourcesService.uploadFileToCloudinary(file);
  }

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
