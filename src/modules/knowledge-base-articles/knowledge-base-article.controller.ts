import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Put,
  Param,
  Delete,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { KnowledgeBaseArticleService } from './knowledge-base-article.service';
import { CreateKnowledgeBaseArticleDto } from './dto/create-knowledge-base-article.dto';
import { UpdateKnowledgeBaseArticleDto } from './dto/update-knowledge-base-article.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { KnowledgeBaseArticle } from './entities/knowledge-base-article.entity';

@ApiTags('knowledge-base')
@Controller('kb/articles')
export class KnowledgeBaseArticleController {
  constructor(private readonly service: KnowledgeBaseArticleService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create article' })
  @ApiCreatedResponse({ description: 'The article has been successfully created.', type: KnowledgeBaseArticle })
  create(@Req() req, @Body() dto: CreateKnowledgeBaseArticleDto) {
    if (!dto.createdBy && req.user) {
      dto.createdBy = req.user?.userId || req.user?.id;
    }
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List/search published articles' })
  @ApiQuery({ name: 'q', required: false, description: 'Search term for title or content' })
  @ApiQuery({ name: 'all', required: false, description: 'Return all articles including drafts/unpublished' })
  @ApiOkResponse({ description: 'List of articles', type: [KnowledgeBaseArticle] })
  findAll(@Query('q') query?: string, @Query('all') all?: string) {
    return this.service.findAll(query, all === 'true');
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get article by slug' })
  @ApiParam({ name: 'slug', description: 'The unique slug of the article' })
  @ApiOkResponse({ description: 'The found article', type: KnowledgeBaseArticle })
  findOne(@Param('slug') slug: string) {
    return this.service.findOneBySlug(slug);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update article' })
  @ApiParam({ name: 'id', description: 'The unique ID (UUID) of the article' })
  @ApiOkResponse({ description: 'The updated article', type: KnowledgeBaseArticle })
  update(@Param('id') id: string, @Body() dto: UpdateKnowledgeBaseArticleDto) {
    return this.service.update(id, dto);
  }

  @Patch(':id/publish')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Publish/unpublish article' })
  @ApiParam({ name: 'id', description: 'The unique ID (UUID) of the article' })
  @ApiBody({ schema: { type: 'object', properties: { published: { type: 'boolean' } } } })
  @ApiOkResponse({ description: 'The published/unpublished article', type: KnowledgeBaseArticle })
  publish(@Param('id') id: string, @Body('published') published: boolean) {
    return this.service.publish(id, published);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete article' })
  @ApiParam({ name: 'id', description: 'The unique ID (UUID) of the article' })
  @ApiOkResponse({ description: 'Article deleted successfully' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
