import { IsString, IsNotEmpty, IsOptional, IsUUID, IsBoolean, IsDate } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateChatSessionDto {
  @IsNotEmpty()
  @IsUUID()
  customerId: string;

  @IsOptional()
  @IsUUID()
  agentId?: string;

  @IsOptional()
  @IsBoolean()
  isEnterprise?: boolean;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startedAt?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endedAt?: Date;
}