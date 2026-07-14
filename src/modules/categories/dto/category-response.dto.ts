import { ApiProperty } from '@nestjs/swagger';
import { Category } from '../entities/category.entity';

export class CategoryResponseDto {
    @ApiProperty({ example: true })
    success: boolean;

    @ApiProperty({ example: 'Category created successfully' })
    message: string;

    @ApiProperty({ type: () => Category })
    data: Category;
}