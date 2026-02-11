// src/types/librenms/librenms-alert.dto.ts

export interface LibreNmsAlertDto {
  id: number;

  alertId: string;
  alertName: string;
  severity: string;
  state: string;

  deviceHost: string;
  deviceIp: string;

  detectedAt: string;

  read: boolean;
  resolved: boolean;
}
