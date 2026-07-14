export class CreateTicketLogDto {
  ticketId: string;
  actorId: string;
  action: string;
  previousValue?: string;
  newValue?: string;
}
