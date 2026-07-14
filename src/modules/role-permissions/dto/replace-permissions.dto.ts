import { ArrayNotEmpty, IsArray, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ReplacePermissionsDto {
    @ApiProperty({
        example: [
            'a1b2c3d4-1234-5678-9abc-def012345678',
            'e5f6g7h8-1234-5678-9abc-def012345678',
        ],
        description:
            'Full list of permission IDs the role should have. Any existing permissions not in this list will be removed, and any missing ones will be added.',
        type: [String],
    })
    @IsArray()
    @ArrayNotEmpty()
    @IsUUID('4', { each: true })
    permissionIds: string[];
}