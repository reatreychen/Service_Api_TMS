import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  Res,
  StreamableFile,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiCreatedResponse, ApiOkResponse } from '@nestjs/swagger';
import { ReportService } from './report.service';
import { CreateReportDto } from './dto/create-report.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Report } from './entities/report.entity';
import type { Response } from 'express';

@ApiTags('reports')
@Controller('reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReportController {
  constructor(private readonly service: ReportService) {}

  @Post()
  @ApiOperation({ summary: 'Generate a new report' })
  @ApiCreatedResponse({ description: 'Report generated successfully', type: Report })
  create(@Req() req, @Body() dto: CreateReportDto) {
    dto.generatedById = req.user?.id;
    return this.service.create(dto);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get real-time analytics from the database' })
  @ApiQuery({ name: 'period', required: false, description: 'Period in days (default: 30)' })
  @ApiQuery({ name: 'department', required: false, description: 'Department filter (default: All Departments)' })
  @ApiOkResponse({ description: 'Analytics data' })
  getAnalytics(
    @Query('period') period?: string,
    @Query('department') department?: string,
  ) {
    return this.service.getAnalytics(
      period ? parseInt(period, 10) : 30,
      department,
    );
  }

  @Get()
  @ApiOperation({ summary: 'List generated reports' })
  @ApiOkResponse({ description: 'List of reports', type: [Report] })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get report metadata and status' })
  @ApiParam({ name: 'id', description: 'Report ID (UUID)' })
  @ApiOkResponse({ description: 'Report details', type: Report })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Download generated file' })
  @ApiParam({ name: 'id', description: 'Report ID (UUID)' })
  @ApiOkResponse({ description: 'File stream of the report' })
  async download(@Param('id') id: string, @Res({ passthrough: true }) res: Response) {
    const { buffer, mimeType, fileName } = await this.service.download(id);

    res.set({
      'Content-Type': mimeType,
      'Content-Disposition': `attachment; filename="${fileName}"`,
    });

    return new StreamableFile(buffer);
  }
}
