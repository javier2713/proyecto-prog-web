// src/components/AppNavBar/LibreNmsBell.tsx
import { useState } from 'react';
import { useLibreNmsAlerts } from '@/hooks/useLibreNmsTickets';
import {
  markLibreNmsAlertRead,
  resolveLibreNmsAlert,
} from '@/api/librenms.api';
import { LibreNmsAlertModal } from './LibreNmsAlertModal';
import './LibreNmsBell.css';

export function LibreNmsBell() {
  const { alerts, count, loading } = useLibreNmsAlerts();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  const latestAlert = alerts[0];
  const activeAlert =
    alerts.find(a => a.id === selected) ?? null;

  const toggle = () => setOpen(v => !v);

  const openAlert = async (id: number) => {
    setSelected(id);
    await markLibreNmsAlertRead(id);
  };

  const markRead = async (id: number) => {
    await markLibreNmsAlertRead(id);
  };

  const resolve = async (id: number) => {
    await resolveLibreNmsAlert(id);
    setSelected(null);
  };

  return (
    <div className="librenms-bell">
      <button
        type="button"
        className="bell-button"
        onClick={toggle}
        aria-expanded={open ? 'true' : 'false'}
      >
        🔔
        {count > 0 && <span className="badge">{count}</span>}
      </button>

      {open && (
        <div className="bell-dropdown">
          {loading && (
            <div className="bell-empty">
              Cargando alertas…
            </div>
          )}

          {!loading &&
            alerts.map(alert => (
              <div
                key={alert.id}
                className={`bell-item ${
                  alert.read ? 'bell-item-read' : ''
                }`}
                onClick={() => openAlert(alert.id)}
              >
                <strong>[{alert.severity}]</strong>{' '}
                {alert.alertName}
                <div className="bell-sub">
                  {alert.deviceHost} — {alert.deviceIp}
                </div>
              </div>
            ))}
        </div>
      )}

      {!open && latestAlert && (
        <div className="bell-preview">
          <strong>[{latestAlert.severity}]</strong>{' '}
          {latestAlert.alertName}
        </div>
      )}

      <LibreNmsAlertModal
        alert={activeAlert}
        onMarkRead={markRead}
        onResolve={resolve}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
