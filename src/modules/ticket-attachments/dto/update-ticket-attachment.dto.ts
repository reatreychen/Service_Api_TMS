import { PartialType } from '@nestjs/mapped-types';
import { CreateTicketAttachmentDto } from './create-ticket-attachment.dto';

export class UpdateTicketAttachmentDto extends PartialType(CreateTicketAttachmentDto) {}
