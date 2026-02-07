// src/hooks/useLibreNmsAlerts.ts
import { useEffect, useState } from 'react';
import { getActiveLibreNmsAlerts } from '@/api/librenms.api';
import type { LibreNmsAlertDto } from '@/types/librenms/librenms-alert.dto';

export function useLibreNmsAlerts() {
  const [alerts, setAlerts] = useState<LibreNmsAlertDto[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    const fetchAlerts = async () => {
      setLoading(true);
      try {
        const data = await getActiveLibreNmsAlerts();

        if (!mounted) return;

        setAlerts(Array.isArray(data) ? data : []);
      } catch {
        if (mounted) setAlerts([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchAlerts();
    const interval = setInterval(fetchAlerts, 60_000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return {
    alerts,
    count: alerts.length,
    loading,
  };
}
