import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import {TicketStatus} from "../../../comon/enum";

export class UpdateTicketStatusDto {
    @ApiProperty({ enum: TicketStatus, example: TicketStatus.IN_PROGRESS })
    @IsEnum(TicketStatus)
    @IsNotEmpty()
    status: TicketStatus;
}