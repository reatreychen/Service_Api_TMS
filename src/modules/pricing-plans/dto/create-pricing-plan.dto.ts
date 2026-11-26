import { IsString, IsOptional, IsBoolean, IsNumber } from 'class-validator';

export class CreatePricingPlanDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  monthlyPrice?: string;

  @IsOptional()
  @IsString()
  annualPrice?: string;

  @IsOptional()
  @IsString()
  agentLimit?: string;

  @IsOptional()
  @IsString()
  storageLimit?: string;

  @IsOptional()
  @IsNumber()
  subscriptions?: number;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  billingCycle?: string;

  @IsOptional()
  @IsBoolean()
  highlighted?: boolean;

  @IsOptional()
  @IsString()
  icon?: string;
}
