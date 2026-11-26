import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength, ValidateIf } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    example: 'Billing Issues',
    description: 'Name of the category',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({
    example: 'b3f1c9a0-2e34-4d3f-9b0a-1234567890ab',
    description: 'ID of the department this category belongs to',
    nullable: true,
  })
  @IsOptional()
  @ValidateIf((_, val) => val !== null && val !== undefined)
  @IsUUID()
  department_id?: string | null;
}