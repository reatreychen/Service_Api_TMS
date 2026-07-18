import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class QueryTicketLogDto {
  @ApiPropertyOptional({ description: 'Filter logs by ticket ID' })
  @IsUUID()
  @IsOptional()
  ticketId?: string;

  @ApiPropertyOptional({ description: 'Filter logs by actor (user) ID' })
  @IsUUID()
  @IsOptional()
  actorId?: string;

  @ApiPropertyOptional({ description: 'Filter logs by action name' })
  @IsString()
  @IsOptional()
  action?: string;
}
