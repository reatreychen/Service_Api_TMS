import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator';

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

  @ApiProperty({
    example: 'b3f1c9a0-2e34-4d3f-9b0a-1234567890ab',
    description: 'ID of the department this category belongs to',
  })
  @IsUUID()
  @IsNotEmpty()
  department_id: string;
}