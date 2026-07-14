import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsDateString,
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
} from 'class-validator';
import {TicketPriority} from "../../../comon/enum";

export class CreateTicketDto {
    @ApiProperty({ example: 'b3f1c9a0-2e34-4d3f-9b0a-1234567890ab' })
    @IsUUID()
    @IsNotEmpty()
    customerId: string;

    @ApiPropertyOptional({ example: 'a1c9f3b0-....', description: 'Agent to assign at creation time (optional)' })
    @IsOptional()
    @IsUUID()
    assignedAgentId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    categoryId?: string;

    @ApiProperty({ enum: TicketPriority, example: TicketPriority.MEDIUM })
    @IsEnum(TicketPriority)
    priority: TicketPriority;

    @ApiProperty({ example: 'Unable to log in to my account' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    subject: string;

    @ApiPropertyOptional({ example: 'I keep getting a 500 error after entering my password.' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({ example: '2026-07-20T12:00:00.000Z', description: 'SLA due date' })
    @IsOptional()
    @IsDateString()
    slaDueAt?: string;
}