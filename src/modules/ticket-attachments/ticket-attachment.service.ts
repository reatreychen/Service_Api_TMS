import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TicketAttachment } from './entities/ticket-attachment.entity';
import { CreateTicketAttachmentDto } from './dto/create-ticket-attachment.dto';
import { CloudinaryService } from '../../cloudinary/cloudinary.service';
import { ApiResponse } from '../../comon/interfaces/api-response.interface';
import { ResponseHelper } from '../../comon/helpers/response.helper';

@Injectable()
export class TicketAttachmentService {
  private readonly logger = new Logger(TicketAttachmentService.name);

  constructor(
    @InjectRepository(TicketAttachment)
    private readonly repo: Repository<TicketAttachment>,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  /**
   * Upload a file to Cloudinary and persist the attachment record.
   */
  async upload(
    file: Express.Multer.File,
    ticketId: string,
    uploadedById: string,
  ): Promise<ApiResponse<TicketAttachment>> {
    let cloudResult: Awaited<ReturnType<CloudinaryService['uploadFile']>>;

    try {
      cloudResult = await this.cloudinaryService.uploadFile(
        file.buffer,
        file.originalname,
        'tms/attachments',
      );
    } catch (error) {
      this.logger.error(`Cloudinary upload failed: ${error.message}`);
      throw new BadRequestException('File upload to Cloudinary failed');
    }

    const dto: CreateTicketAttachmentDto = {
      ticketId,
      uploadedById,
      fileName: file.originalname,
      fileType: file.mimetype,
      fileSize: file.size,
      fileUrl: cloudResult.secure_url,
      cloudinaryPublicId: cloudResult.public_id,
    };

    try {
      const entity = this.repo.create(dto as Partial<TicketAttachment>);
      const saved = await this.repo.save(entity);
      return ResponseHelper.success('File uploaded successfully', saved);
    } catch (error) {
      // Attempt cleanup if DB save fails
      await this.cloudinaryService
        .deleteFile(cloudResult.public_id)
        .catch(() => {});
      this.logger.error(`Failed to save attachment record: ${error.message}`);
      throw new BadRequestException('Could not save attachment record');
    }
  }

  /**
   * List all attachments, filtered by ticketId.
   */
  async findByTicket(ticketId: string): Promise<ApiResponse<TicketAttachment[]>> {
    const attachments = await this.repo.find({
      where: { ticketId },
      relations: ['uploadedBy'],
      order: { createdAt: 'ASC' },
    });
    return ResponseHelper.success('Attachments fetched successfully', attachments);
  }

  /**
   * List all attachments across all tickets.
   */
  async findAll(): Promise<ApiResponse<{ data: TicketAttachment[]; meta: { total: number } }>> {
    const [data, total] = await this.repo.findAndCount({
      relations: ['uploadedBy'],
      order: { createdAt: 'DESC' },
    });
    return ResponseHelper.success('Attachments fetched successfully', { data, meta: { total } });
  }

  /**
   * Get a single attachment by ID.
   */
  async findOne(id: string): Promise<ApiResponse<TicketAttachment>> {
    const entity = await this.repo.findOne({
      where: { id } as any,
      relations: ['uploadedBy', 'ticket'],
    });
    if (!entity) {
      throw new NotFoundException(`Attachment ${id} not found`);
    }
    return ResponseHelper.success('Attachment fetched successfully', entity);
  }

  /**
   * Delete attachment record and remove file from Cloudinary.
   */
  async remove(id: string): Promise<void> {
    const entityRes = await this.findOne(id);
    const entity = entityRes.data as TicketAttachment;

    if (entity.cloudinaryPublicId) {
      await this.cloudinaryService
        .deleteFile(entity.cloudinaryPublicId)
        .catch((err) =>
          this.logger.warn(`Cloudinary delete failed for ${entity.cloudinaryPublicId}: ${err.message}`),
        );
    }

    await this.repo.delete(id);
  }
}
