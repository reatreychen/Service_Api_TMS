import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

/**
 * This DTO is populated automatically by the controller from the uploaded
 * file and the authenticated user — it is NOT sent directly by the client.
 */
export class CreateTicketAttachmentDto {
  @ApiProperty({ description: 'UUID of the ticket this attachment belongs to' })
  @IsUUID()
  @IsNotEmpty()
  ticketId: string;

  @ApiProperty()
  fileName: string;

  @ApiProperty()
  fileType: string;

  @ApiProperty()
  fileSize: number;

  @ApiProperty()
  fileUrl: string;

  @ApiProperty()
  cloudinaryPublicId: string;

  @ApiProperty({ description: 'UUID of the user uploading the file' })
  @IsUUID()
  @IsNotEmpty()
  uploadedById: string;
}
