import { PartialType } from '@nestjs/mapped-types';
import { CreateTicketLogDto } from './create-ticket-log.dto';

export class UpdateTicketLogDto extends PartialType(CreateTicketLogDto) {}
