import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import {ApiProperty, ApiPropertyOptional} from "@nestjs/swagger";

export class CreateDepartmentDto {
  @ApiProperty({ example: 'Customer Support' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'Handles all customer support tickets' })
  @IsOptional()
  @IsString()
  description?: string;
}