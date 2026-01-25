import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

import { LibreNmsCreateTicketDto } from './dto/librenms-create-ticket.dto';
import { LibreNmsAlertClearDto } from './dto/librenms-alert-clear.dto';

import { TicketEventType, TicketSource, TicketStatus } from '@prisma/client';

import { RecordHistoryEventHelper } from '../tickethistory/helpers/record-history-event.helper';
import { LibreNmsHistoryMetadata } from './types/librenms-history.metadata';

import { mapLibreNmsSeverityToImpactLevel } from './helpers/map-librenms-severity.helpe';

@Injectable()
export class LibreNmsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly recordHistory: RecordHistoryEventHelper,
  ) {}

  async registerAlert(dto: LibreNmsCreateTicketDto): Promise<void> {
    const {
      alert_id,
      alert_name,
      alert_severity,
      device,
      timestamps,
      raw_payload,
    } = dto;

    await this.prisma.$transaction(async (tx) => {
      // 1️⃣ Idempotencia
      const existing = await tx.ticket.findFirst({
        where: {
          code: `NMS-${alert_id}`,
          source: TicketSource.LIBRENMS,
        },
        select: { id: true },
      });

      if (existing) return;

      // 2️⃣ Resolver contrato técnico NMS
      const serviceContract = await tx.serviceContract.findFirst({
        where: {
          clientRfc: 'NMS',
          active: true,
        },
        select: { id: true },
      });

      if (!serviceContract) {
        throw new Error('NMS service contract not configured');
      }

      // 3️⃣ Crear Ticket ALERTA
      const ticket = await tx.ticket.create({
        data: {
          code: `NMS-${alert_id}`,
          status: TicketStatus.OPEN,
          source: TicketSource.LIBRENMS,

          clientRfc: 'NMS',
          serviceContractId: serviceContract.id,

          createdById: null,
          requestedBy: 'LibreNMS',

          impactLevel: mapLibreNmsSeverityToImpactLevel(alert_severity),
          problemDescription: alert_name,
          eventLocation: device.location,
          estimatedStart: new Date(timestamps.detected_at),

          initialFindings: `Alerta automática en ${device.hostname} (${device.ip})`,
          openedAt: new Date(timestamps.detected_at),
        },
      });

      // 4️⃣ Historial
      await this.recordHistory.record({
        ticketId: ticket.id,
        eventType: TicketEventType.IMPORTED_FROM_LIBRENMS,
        fromStatus: null,
        toStatus: TicketStatus.OPEN,
        performedById: null,
        metadata: new LibreNmsHistoryMetadata({
          alert_id,
          alert_name,
          alert_severity,
          device: {
            hostname: device.hostname,
            ip: device.ip,
            location: device.location,
          },
          timestamps: {
            detected_at: timestamps.detected_at,
          },
          raw_payload,
        }),
      });
    });
  }

  async alertClear(dto: LibreNmsAlertClearDto): Promise<void> {
    const { alert_id, alert_name, timestamps, raw_payload } = dto;

    const ticket = await this.prisma.ticket.findFirst({
      where: {
        code: `NMS-${alert_id}`,
        source: TicketSource.LIBRENMS,
      },
      select: { id: true, status: true },
    });

    if (!ticket) return;

    await this.recordHistory.record({
      ticketId: ticket.id,
      eventType: TicketEventType.UPDATED,
      fromStatus: ticket.status,
      toStatus: ticket.status,
      performedById: null,
      metadata: new LibreNmsHistoryMetadata({
        alert_id,
        alert_name,
        alert_severity: 'cleared',
        device: {
          hostname: 'unknown',
          ip: 'unknown',
        },
        timestamps: {
          detected_at: timestamps.cleared_at,
        },
        raw_payload,
      }),
    });
  }
}
