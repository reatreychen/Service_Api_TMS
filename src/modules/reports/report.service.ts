import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Report } from './entities/report.entity';
import { CreateReportDto } from './dto/create-report.dto';
import { ResponseHelper } from '../../comon/helpers/response.helper';
import { ReportExportFormat } from '../../comon/enum';

@Injectable()
export class ReportService {
  constructor(
    @InjectRepository(Report)
    private readonly repo: Repository<Report>,
  ) {}

  async create(dto: CreateReportDto) {
    const { generatedById, ...rest } = dto;
    const entity = this.repo.create({
      ...rest,
      generatedById: generatedById,
    });
    const saved = await this.repo.save(entity);
    return ResponseHelper.success('Report generated successfully', saved);
  }

  async findAll() {
    const reports = await this.repo.find({ order: { createdAt: 'DESC' } });
    return ResponseHelper.success('Reports retrieved successfully', reports);
  }

  async findOne(id: string) {
    const entity = await this.repo.findOne({ where: { id } as any });
    if (!entity) {
      throw new NotFoundException(`Report with id ${id} not found`);
    }
    return ResponseHelper.success('Report retrieved successfully', entity);
  }

  async download(id: string) {
    const report = await this.repo.findOne({ where: { id } as any });
    if (!report) {
      throw new NotFoundException(`Report with id ${id} not found`);
    }

    let fileContent = '';
    let mimeType = 'text/plain';

    if (report.exportFormat === ReportExportFormat.CSV) {
      fileContent = 'col1,col2\nval1,val2';
      mimeType = 'text/csv';
    } else if (report.exportFormat === ReportExportFormat.PDF) {
      fileContent = '%PDF-1.4\n...mock pdf...';
      mimeType = 'application/pdf';
    }

    const buffer = Buffer.from(fileContent, 'utf-8');
    return {
      buffer,
      mimeType,
      fileName: `report_${report.id}.${report.exportFormat.toLowerCase()}`
    };
  }
}
