import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateTicketCommentDto {
  @ApiProperty({ description: 'The UUID of the ticket' })
  @IsUUID()
  @IsNotEmpty()
  ticketId: string;

  @ApiProperty({ description: 'The UUID of the user making the comment' })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ description: 'The comment message' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiPropertyOptional({ description: 'Whether the comment is internal only' })
  @IsBoolean()
  @IsOptional()
  isInternal?: boolean;
}
