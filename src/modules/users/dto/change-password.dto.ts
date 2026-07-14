import { IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ChangePasswordDto {
    @ApiProperty({ example: 'OldPass123' })
    @IsNotEmpty()
    currentPassword: string;

    @ApiProperty({ example: 'NewPass456', minLength: 6 })
    @IsNotEmpty()
    @MinLength(6)
    newPassword: string;
}