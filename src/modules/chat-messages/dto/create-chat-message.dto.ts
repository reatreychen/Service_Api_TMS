import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class CreateChatMessageDto {
  @IsNotEmpty()
  @IsUUID()
  sessionId: string;

  @IsNotEmpty()
  @IsUUID()
  senderId: string;

  @IsNotEmpty()
  @IsString()
  message: string;
}