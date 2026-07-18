import { IsEnum, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ReportExportFormat } from '../../../comon/enum';

export class CreateReportDto {
  @ApiProperty({ description: 'Type of report' })
  @IsString()
  @IsNotEmpty()
  reportType: string;

  @ApiProperty({ enum: ReportExportFormat, description: 'Format to export' })
  @IsEnum(ReportExportFormat)
  @IsNotEmpty()
  exportFormat: ReportExportFormat;

  @ApiPropertyOptional({ description: 'Filters to apply' })
  @IsOptional()
  @IsObject()
  filters?: Record<string, any>;

  @IsOptional()
  @IsString()
  generatedById?: string;
}