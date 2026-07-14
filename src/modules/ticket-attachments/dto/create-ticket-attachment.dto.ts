export class CreateTicketAttachmentDto {
  ticketId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
  uploadedBy: string;
}
