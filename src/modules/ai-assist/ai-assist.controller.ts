import {
  Body,
  Controller,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiOkResponse,
  ApiTags,
  ApiBody,
} from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { AiAssistService } from './ai-assist.service';
import { KnowledgeBaseArticleService } from '../knowledge-base-articles/knowledge-base-article.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket } from '../tickets/entities/ticket.entity';
import { User } from '../users/entities/user.entity';
import { Category } from '../categories/entities/category.entity';
import { CurrentUser } from '../../comon/decorators/current-user.decorator';
import { ResponseHelper } from '../../comon/helpers/response.helper';

class SuggestDto {
  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  description: string;
}

class DraftReplyDto {
  @IsUUID()
  @IsNotEmpty()
  ticketId: string;
}

@ApiTags('AI Assist')
@Controller('ai-assist')
export class AiAssistController {
  constructor(
    private readonly aiAssistService: AiAssistService,
    private readonly kbService: KnowledgeBaseArticleService,
    @InjectRepository(Ticket) private readonly ticketRepo: Repository<Ticket>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Category) private readonly categoryRepo: Repository<Category>,
  ) {}

  @Post('suggest')
  @ApiOperation({
    summary: 'AI-powered category suggestion and KB article matching',
    description:
      'Analyzes ticket subject and description using Gemini AI to suggest the best category and relevant knowledge base articles.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['subject', 'description'],
      properties: {
        subject: { type: 'string', example: 'Cannot login to dashboard' },
        description: {
          type: 'string',
          example: 'I keep getting an invalid password error after resetting my password.',
        },
      },
    },
  })
  @ApiOkResponse({ description: 'AI suggestion result' })
  async suggest(@Body() dto: SuggestDto) {
    // Fetch all categories and published articles in parallel
    const [categories, articleRes] = await Promise.all([
      this.categoryRepo.find({ order: { name: 'ASC' } }),
      this.kbService.findAll(undefined, false),
    ]);

    const articles: any[] = (articleRes as any)?.data ?? [];

    const result = await this.aiAssistService.suggest(
      dto.subject,
      dto.description,
      categories.map((c) => ({ id: c.id, name: c.name })),
      articles,
    );

    return ResponseHelper.success('AI suggestion generated', result);
  }

  @Post('draft-reply')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'AI-generated first-response draft for an agent',
    description:
      'Uses Gemini AI to draft a professional first response for a support ticket.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['ticketId'],
      properties: {
        ticketId: {
          type: 'string',
          format: 'uuid',
          example: 'b3f1c9a0-2e34-4d3f-9b0a-1234567890ab',
        },
      },
    },
  })
  @ApiOkResponse({ description: 'AI drafted reply' })
  async draftReply(
    @Body() dto: DraftReplyDto,
    @CurrentUser('userId') agentId: string,
  ) {
    const ticket = await this.ticketRepo.findOne({
      where: { id: dto.ticketId },
      relations: ['customer', 'assignedAgent', 'category'],
    });

    if (!ticket) {
      return ResponseHelper.success('Ticket not found', {
        draft: 'Thank you for contacting support. I will look into this right away.',
      });
    }

    const agent = await this.userRepo.findOne({ where: { id: agentId } });

    const result = await this.aiAssistService.draftReply(
      ticket.subject ?? '',
      ticket.description ?? '',
      ticket.customer?.fullName ?? 'Customer',
      agent?.fullName ?? 'Support Team',
      ticket.category?.name ?? 'General',
      ticket.priority ?? 'MEDIUM',
    );

    return ResponseHelper.success('Draft reply generated', result);
  }
}
