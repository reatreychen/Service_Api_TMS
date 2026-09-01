import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class RateTicketDto {
  @ApiProperty({ example: 5, description: 'Rating score from 1 to 5 stars' })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiPropertyOptional({ example: 'Great support! The agent resolved my issue very fast.', description: 'Optional feedback text' })
  @IsOptional()
  @IsString()
  feedback?: string;
}
