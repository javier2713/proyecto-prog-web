// src/libre-nms/constants/librenms.constants.ts

export const LIBRENMS_SOURCE = 'LIBRENMS';

export const LIBRENMS_ALERT_STATES = {
  FIRING: 'firing',
  RECOVERED: 'recovered',
} as const;

export const LIBRENMS_SEVERITY_MAP = {
  critical: 'CRITICAL',
  high: 'HIGH',
  medium: 'MEDIUM',
  low: 'LOW',
  info: 'INFO',
} as const;
