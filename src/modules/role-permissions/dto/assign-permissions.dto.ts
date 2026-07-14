import { ArrayNotEmpty, IsArray, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignPermissionsDto {
    @ApiProperty({
        example: [
            'a1b2c3d4-1234-5678-9abc-def012345678',
            'e5f6g7h8-1234-5678-9abc-def012345678',
        ],
        description: 'List of permission IDs to assign to the role',
        type: [String],
    })
    @IsArray()
    @ArrayNotEmpty()
    @IsUUID('4', { each: true })
    permissionIds: string[];
}