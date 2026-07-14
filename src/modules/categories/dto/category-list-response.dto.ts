import { ApiProperty } from '@nestjs/swagger';
import {Category} from "../entities/category.entity";
export class PaginationMetaDto {
    @ApiProperty({ example: 1 })
    page: number;

    @ApiProperty({ example: 20 })
    limit: number;

    @ApiProperty({ example: 134 })
    total: number;

    @ApiProperty({ example: 7 })
    totalPages: number;
}

export class CategoryListResponseDto {
    @ApiProperty({ type: () => Category, isArray: true })
    data: Category[];

    @ApiProperty({ type: () => PaginationMetaDto })
    meta: PaginationMetaDto;
}