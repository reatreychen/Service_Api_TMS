import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class QueryTicketAssignmentDto {
    @ApiPropertyOptional({ description: 'Filter by ticket ID' })
    @IsOptional()
    @IsUUID()
    ticketId?: string;

    @ApiPropertyOptional({ description: 'Filter by assignee (assignedTo) user ID' })
    @IsOptional()
    @IsUUID()
    assignedToId?: string;

    @ApiPropertyOptional({ description: 'Filter by assigner (assignedBy) user ID' })
    @IsOptional()
    @IsUUID()
    assignedById?: string;
}