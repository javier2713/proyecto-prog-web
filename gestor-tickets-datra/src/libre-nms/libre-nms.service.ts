import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

import { LibreNmsCreateTicketDto } from './dto/librenms-create-ticket.dto';
import { LibreNmsAlertClearDto } from './dto/librenms-alert-clear.dto';

import { LIBRENMS_ALERT_STATES } from './constants/librenms.constants';

@Injectable()
export class LibreNmsService {
  constructor(private readonly prisma: PrismaService) {}

  // ======================================================
  // ALERTA ACTIVA (FIRING) — LibreNMS
  // ======================================================
  async registerAlert(dto: LibreNmsCreateTicketDto): Promise<void> {
    const {
      alert_id,
      alert_name,
      alert_severity,
      alert_state,
      device,
      timestamps,
      raw_payload,
    } = dto;

    const state = alert_state?.toLowerCase();

    if (state !== LIBRENMS_ALERT_STATES.FIRING) {
      return;
    }

    const rawPayload: Prisma.InputJsonValue | undefined = raw_payload
      ? (raw_payload as Prisma.InputJsonValue)
      : undefined;

    await this.prisma.libreNmsAlert.upsert({
      where: { alertId: alert_id },
      create: {
        alertId: alert_id,
        alertName: alert_name,
        severity: alert_severity,
        state,

        deviceHost: device.hostname,
        deviceIp: device.ip,

        detectedAt: new Date(timestamps.detected_at),
        rawPayload,

        read: false,
        resolved: false,
      },
      update: {
        alertName: alert_name,
        severity: alert_severity,
        state,

        deviceHost: device.hostname,
        deviceIp: device.ip,

        detectedAt: new Date(timestamps.detected_at),
        rawPayload,
      },
    });
  }

  // ======================================================
  // ALERTAS ACTIVAS (UI)
  // ======================================================
  async getActiveAlerts() {
    return this.prisma.libreNmsAlert.findMany({
      where: {
        resolved: false,
      },
      orderBy: {
        detectedAt: 'desc',
      },
    });
  }

  // ======================================================
  // ACTUALIZAR ALERTA (UI)
  // ======================================================
  async updateAlert(
    id: string,
    data: { read?: boolean; resolved?: boolean },
  ): Promise<void> {
    const alertId = Number(id);

    if (Number.isNaN(alertId)) {
      throw new Error('Invalid LibreNMS alert id');
    }

    await this.prisma.libreNmsAlert.update({
      where: { id: alertId },
      data,
    });
  }

  // ======================================================
  // ALERTA RECUPERADA / CLEARED — LibreNMS
  // ======================================================
  async alertClear(dto: LibreNmsAlertClearDto): Promise<void> {
    const { alert_id, alert_state, raw_payload } = dto;

    const rawPayload: Prisma.InputJsonValue | undefined = raw_payload
      ? (raw_payload as Prisma.InputJsonValue)
      : undefined;

    await this.prisma.libreNmsAlert.updateMany({
      where: {
        alertId: alert_id,
        resolved: false,
      },
      data: {
        state: alert_state?.toLowerCase() ?? LIBRENMS_ALERT_STATES.RECOVERED,
        resolved: true,
        rawPayload,
      },
    });
  }
}
