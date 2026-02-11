// src/components/LibreNmsAlertModal.tsx
import { Modal, Button } from 'react-bootstrap';
import type { LibreNmsAlertDto } from '@/types/librenms/librenms-alert.dto';

type Props = {
  alert: LibreNmsAlertDto | null;
  onMarkRead: (id: number) => void;
  onResolve: (id: number) => void;
  onClose: () => void;
};

export function LibreNmsAlertModal({
  alert,
  onMarkRead,
  onResolve,
  onClose,
}: Props) {
  if (!alert) return null;

  return (
    <Modal show onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>
          [{alert.severity}] {alert.alertName}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <p>
          <strong>Host:</strong> {alert.deviceHost}
        </p>
        <p>
          <strong>IP:</strong> {alert.deviceIp}
        </p>
        <p>
          <strong>Detectada:</strong>{' '}
          {new Date(alert.detectedAt).toLocaleString()}
        </p>
      </Modal.Body>

      <Modal.Footer>
        <Button
          variant="outline-primary"
          onClick={() => onMarkRead(alert.id)}
          disabled={alert.read}
        >
          {alert.read ? 'Alerta ya vista' : 'Marcar como visto'}
        </Button>

        <Button
          variant="danger"
          onClick={() => onResolve(alert.id)}
        >
          Resolver alerta
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
