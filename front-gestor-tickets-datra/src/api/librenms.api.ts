// src/api/librenms.api.ts
import { api } from '@/lib/axios';
import type { LibreNmsAlertDto } from '@/types/librenms/librenms-alert.dto';

type ApiResponse<T> = {
  data: T;
};

export async function getActiveLibreNmsAlerts() {
  const res = await api.get<ApiResponse<LibreNmsAlertDto[]>>(
    '/integrations/librenms/alerts/active',
  );

  return res.data.data;
}

export async function updateLibreNmsAlert(
  id: number,
  payload: { read?: boolean; resolved?: boolean },
) {
  await api.patch(`/integrations/librenms/alerts/${id}`, payload);
}

export async function markLibreNmsAlertRead(id: number) {
  await api.patch(`/integrations/librenms/alerts/${id}`, {
    read: true,
  });
}

export async function resolveLibreNmsAlert(id: number) {
  await api.patch(`/integrations/librenms/alerts/${id}`, {
    resolved: true,
  });
}
