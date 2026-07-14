import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class CreateTicketAssignmentDto {
  @ApiProperty({ description: 'ID of the ticket being assigned' })
  @IsUUID()
  @IsNotEmpty()
  ticketId: string;

  @ApiProperty({ description: 'ID of the user performing the assignment' })
  @IsUUID()
  @IsNotEmpty()
  assignedById: string;

  @ApiProperty({ description: 'ID of the user the ticket is assigned to' })
  @IsUUID()
  @IsNotEmpty()
  assignedToId: string;
}