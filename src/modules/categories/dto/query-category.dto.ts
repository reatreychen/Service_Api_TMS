import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class QueryCategoryDto {
    @ApiPropertyOptional({
        description: 'Filter categories by department ID',
        example: 'b3f1c9a0-2e34-4d3f-9b0a-1234567890ab',
    })
    @IsOptional()
    @IsUUID()
    department_id?: string;

    @ApiPropertyOptional({
        description: 'Search categories by name (case-insensitive, partial match)',
        example: 'billing',
    })
    @IsOptional()
    @IsString()
    q?: string; // search by name

    @ApiPropertyOptional({
        description: 'Page number',
        default: 1,
        minimum: 1,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number = 1;

    @ApiPropertyOptional({
        description: 'Items per page',
        default: 20,
        minimum: 1,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    limit?: number = 20;
}