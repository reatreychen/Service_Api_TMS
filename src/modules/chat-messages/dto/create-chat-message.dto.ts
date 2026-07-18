import { IsString, IsNotEmpty, IsUUID, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateChatMessageDto {
  @ApiProperty({ required: false, description: 'Inferred from URL param when using REST API' })
  @IsOptional()
  @IsUUID()
  sessionId?: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsUUID()
  senderId: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  message: string;
}