import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import {TicketPriority} from "../../../comon/enum";

export class UpdateTicketPriorityDto {
    @ApiProperty({ enum: TicketPriority, example: TicketPriority.HIGH })
    @IsEnum(TicketPriority)
    @IsNotEmpty()
    priority: TicketPriority;
}