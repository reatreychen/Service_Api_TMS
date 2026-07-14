import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class AssignTicketDto {
    @ApiProperty({ example: 'a1c9f3b0-2e34-4d3f-9b0a-1234567890ab' })
    @IsUUID()
    @IsNotEmpty()
    assignedTo: string;
}
