import { TicketStatus, ImpactLevel } from '../enums';

export interface LibreNmsAlertTicket {
  id: string;
  code: string;

  problemDescription: string;
  impactLevel: ImpactLevel;
  status: TicketStatus;

  source: 'LIBRENMS';

  eventLocation?: string;
  openedAt: string;

  device?: {
    hostname?: string;
    ip?: string;
  };
}
