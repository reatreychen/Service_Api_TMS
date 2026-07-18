import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateTicketLogDto {
  @ApiProperty({ description: 'UUID of the ticket this log belongs to' })
  @IsUUID()
  @IsNotEmpty()
  ticketId: string;

  @ApiProperty({ description: 'UUID of the user who performed the action' })
  @IsUUID()
  @IsNotEmpty()
  actorId: string;

  @ApiProperty({ description: 'Action that was performed (e.g. STATUS_CHANGED, PRIORITY_CHANGED)' })
  @IsString()
  @IsNotEmpty()
  action: string;

  @ApiPropertyOptional({ description: 'Previous value before the change' })
  @IsString()
  @IsOptional()
  previousValue?: string;

  @ApiPropertyOptional({ description: 'New value after the change' })
  @IsString()
  @IsOptional()
  newValue?: string;
}
