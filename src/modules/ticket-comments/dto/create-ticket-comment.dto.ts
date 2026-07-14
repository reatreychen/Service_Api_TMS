export class CreateTicketCommentDto {
  ticketId: string;
  userId: string;
  message: string;
  isInternal?: boolean;
}
