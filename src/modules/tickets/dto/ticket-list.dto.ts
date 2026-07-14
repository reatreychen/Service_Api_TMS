import { ApiProperty } from '@nestjs/swagger';
import { Ticket } from '../entities/ticket.entity';

export class PaginationMetaDto {
    @ApiProperty({ example: 1 })
    page: number;

    @ApiProperty({ example: 20 })
    limit: number;

    @ApiProperty({ example: 134 })
    total: number;

    @ApiProperty({ example: 7 })
    totalPages: number;
}

export class TicketListDto {
    @ApiProperty({ type: () => Ticket, isArray: true })
    data: Ticket[];

    @ApiProperty({ type: () => PaginationMetaDto })
    meta: PaginationMetaDto;
}