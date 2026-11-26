import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateResourceDto {
  @ApiProperty({ example: '2024 Market Outlook: Logistics & TMS' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: 'Whitepaper • 4.2 MB' })
  @IsString()
  @IsOptional()
  subtitle?: string;

  @ApiPropertyOptional({ example: 'Whitepaper' })
  @IsString()
  @IsOptional()
  type?: string;

  @ApiPropertyOptional({ example: 'Published' })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiPropertyOptional({ example: 'Oct 12, 2023' })
  @IsString()
  @IsOptional()
  dateAdded?: string;

  @ApiPropertyOptional({ example: '1.2k' })
  @IsString()
  @IsOptional()
  downloads?: string;

  @ApiPropertyOptional({ example: '4.5k' })
  @IsString()
  @IsOptional()
  views?: string;

  @ApiPropertyOptional({ example: 'In-depth analysis of supply chain automation and TMS adoption in 2024.' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: '2023-11-01' })
  @IsString()
  @IsOptional()
  scheduleDate?: string;

  @ApiPropertyOptional({ example: '09:00 AM' })
  @IsString()
  @IsOptional()
  scheduleTime?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/demo/image/upload/sample.pdf' })
  @IsString()
  @IsOptional()
  fileUrl?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/demo/image/upload/sample.jpg' })
  @IsString()
  @IsOptional()
  thumbnailUrl?: string;
}
