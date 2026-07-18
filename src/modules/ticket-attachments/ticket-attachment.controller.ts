import {
  Controller,
  Get,
  Post,
  Param,
  Delete,
  Query,
  UploadedFile,
  UseInterceptors,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiConsumes,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { TicketAttachmentService } from './ticket-attachment.service';
import { TicketAttachment } from './entities/ticket-attachment.entity';
import { ApiResponse } from '../../comon/interfaces/api-response.interface';

@ApiTags('Ticket-attachments')
@Controller('ticket-attachments')
export class TicketAttachmentController {
  constructor(private readonly service: TicketAttachmentService) {}

  /**
   * POST /ticket-attachments/upload
   * Upload a single file to Cloudinary and persist the metadata.
   * Query params: ticketId, uploadedById
   */
  @Post('upload')
  @ApiOperation({ summary: 'Upload a file attachment for a ticket (stored on Cloudinary)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiCreatedResponse({ type: TicketAttachment })
  @ApiQuery({ name: 'ticketId', required: true, type: String })
  @ApiQuery({ name: 'uploadedById', required: true, type: String })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
    }),
  )
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Query('ticketId', ParseUUIDPipe) ticketId: string,
    @Query('uploadedById', ParseUUIDPipe) uploadedById: string,
  ): Promise<ApiResponse<TicketAttachment>> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }
    return this.service.upload(file, ticketId, uploadedById);
  }

  @Get()
  @ApiOperation({ summary: 'List all attachments across all tickets' })
  @ApiOkResponse({ type: [TicketAttachment] })
  findAll(): Promise<ApiResponse<{ data: TicketAttachment[]; meta: { total: number } }>> {
    return this.service.findAll();
  }

  @Get('ticket/:ticketId')
  @ApiOperation({ summary: 'Get all attachments for a specific ticket' })
  @ApiOkResponse({ type: [TicketAttachment] })
  findByTicket(
    @Param('ticketId', ParseUUIDPipe) ticketId: string,
  ): Promise<ApiResponse<TicketAttachment[]>> {
    return this.service.findByTicket(ticketId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single attachment by ID' })
  @ApiOkResponse({ type: TicketAttachment })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ApiResponse<TicketAttachment>> {
    return this.service.findOne(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an attachment — removes file from Cloudinary and DB record' })
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.service.remove(id);
  }
}
