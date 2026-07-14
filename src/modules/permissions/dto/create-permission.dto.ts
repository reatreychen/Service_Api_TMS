import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePermissionDto {
  @ApiProperty({ example: 'tickets' })
  @IsNotEmpty()
  @IsString()
  module: string;

  @ApiProperty({ example: 'create' })
  @IsNotEmpty()
  @IsString()
  action: string;
}