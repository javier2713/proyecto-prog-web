import { TicketHistoryBaseMetadata } from '../../ticket/dto/history/ticket-history-base.metadata';

export class LibreNmsHistoryMetadata extends TicketHistoryBaseMetadata {
  readonly source = 'LIBRENMS' as const;

  alert_id!: string;
  alert_name!: string;
  alert_severity!: string;

  device!: {
    hostname: string;
    ip: string;
    location?: string;
  };

  timestamps!: {
    detected_at: string;
  };

  raw_payload?: Record<string, unknown>;

  constructor(data: Omit<LibreNmsHistoryMetadata, 'version' | 'source'>) {
    super();
    Object.assign(this, data);
  }
}
