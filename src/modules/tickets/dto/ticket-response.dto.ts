import { ApiProperty } from '@nestjs/swagger';
import { Ticket } from '../entities/ticket.entity';
import { TicketListDto } from './ticket-list.dto';

export class TicketResponseDto {
    @ApiProperty({ example: true })
    success: boolean;

    @ApiProperty({ example: 'Ticket created successfully' })
    message: string;

    @ApiProperty({ type: () => Ticket })
    data: Ticket;
}

export class TicketListApiResponseDto {
    @ApiProperty({ example: true })
    success: boolean;

    @ApiProperty({ example: 'Tickets fetched successfully' })
    message: string;

    @ApiProperty({ type: () => TicketListDto })
    data: TicketListDto;
}