import { IsNotEmpty, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRolePermissionDto {
  @ApiProperty({ example: 'a1b2c3d4-1234-5678-9abc-def012345678' })
  @IsNotEmpty()
  @IsUUID()
  roleId: string;

  @ApiProperty({ example: 'e5f6g7h8-1234-5678-9abc-def012345678' })
  @IsNotEmpty()
  @IsUUID()
  permissionId: string;
}