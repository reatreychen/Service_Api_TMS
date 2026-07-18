import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class QueryTicketCommentDto {
  @ApiPropertyOptional({ description: 'Filter comments by ticket ID' })
  @IsUUID()
  @IsOptional()
  ticketId?: string;

  @ApiPropertyOptional({ description: 'Filter comments by user ID' })
  @IsUUID()
  @IsOptional()
  userId?: string;
}
