import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsUUID, Matches } from 'class-validator';

export class CreateKnowledgeBaseArticleDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must be lowercase, alphanumeric, and hyphen-separated (e.g. "how-to-reset-password")',
  })
  slug: string;

  @IsNotEmpty()
  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsBoolean()
  published?: boolean;

  @IsNotEmpty()
  @IsUUID()
  createdBy: string;
}

export class CreateNotificationDto {
}