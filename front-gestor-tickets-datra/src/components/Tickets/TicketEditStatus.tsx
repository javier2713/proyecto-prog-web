import { useState } from 'react';
import {
  Card,
  Button,
  Spinner,
  Alert,
  Modal,
} from 'react-bootstrap';

import {
  resolveTicket,
  closeTicket,
  cancelTicket,
} from '@/api/tickets.api';

import { useAuth } from '@/auth/useAuth';
import type { TicketStatus } from '@/types/enums';

/* =============================
   Props
============================= */
interface TicketEditStatusProps {
  ticketId: number;
  status: TicketStatus;
  onActionCompleted?: () => void;
}

/* =============================
   Componente
============================= */
export default function TicketEditStatus({
  ticketId,
  status,
  onActionCompleted,
}: TicketEditStatusProps) {
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  /* =============================
     Cancelación
  ============================= */
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  /* =============================
     Cierre
  ============================= */
  const [showCloseModal, setShowCloseModal] = useState(false);

  /* =============================
     Guards de dominio
  ============================= */
  if (!user) return null;

  const canResolve =
    status === 'OPEN' &&
    ['ADMIN', 'TECNICO', 'INGENIERO'].includes(user.role);

  const canClose =
    status === 'RESOLVED' &&
    ['ADMIN', 'INGENIERO'].includes(user.role);

  const canCancel =
    ['OPEN', 'RESOLVED'].includes(status) &&
    user.role === 'ADMIN';

  const hasActions = canResolve || canClose || canCancel;
  if (!hasActions) return null;

  /* =============================
     Handlers
  ============================= */
  const handleResolve = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      await resolveTicket(ticketId);

      setSuccess('Ticket resuelto correctamente.');
      onActionCompleted?.();
    } catch {
      setError('No fue posible resolver el ticket.');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseConfirm = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      await closeTicket(ticketId);

      setShowCloseModal(false);
      setSuccess('Ticket cerrado correctamente.');
      onActionCompleted?.();
    } catch {
      setError('No fue posible cerrar el ticket.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelConfirm = async () => {
    if (!cancelReason.trim()) {
      setError('Debes indicar un motivo de cancelación.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      await cancelTicket(ticketId, cancelReason.trim());

      setShowCancelModal(false);
      setCancelReason('');
      setSuccess('Ticket cancelado correctamente.');
      onActionCompleted?.();
    } catch {
      setError('No fue posible cancelar el ticket.');
    } finally {
      setLoading(false);
    }
  };

  /* =============================
     Render
  ============================= */
  return (
    <>
      <Card className="mb-4 shadow-sm">
        <Card.Body>
          <h6 className="mb-3">Acciones del ticket</h6>

          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <div className="d-flex gap-2 justify-content-end">
            {canResolve && (
              <Button
                variant="primary"
                onClick={handleResolve}
                disabled={loading}
              >
                {loading ? <Spinner size="sm" /> : 'Resolver'}
              </Button>
            )}

            {canClose && (
              <Button
                variant="success"
                onClick={() => setShowCloseModal(true)}
                disabled={loading}
              >
                Cerrar
              </Button>
            )}

            {canCancel && (
              <Button
                variant="danger"
                onClick={() => setShowCancelModal(true)}
                disabled={loading}
              >
                Cancelar
              </Button>
            )}
          </div>
        </Card.Body>
      </Card>

      {/* =============================
          Modal Cierre
      ============================= */}
      <Modal
        show={showCloseModal}
        onHide={() => setShowCloseModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Cerrar ticket</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <p className="mb-0">
            ¿Confirmas el cierre del ticket?  
            El estado del servicio se determinará automáticamente según el contrato asociado.
          </p>
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowCloseModal(false)}
            disabled={loading}
          >
            Volver
          </Button>

          <Button
            variant="success"
            onClick={handleCloseConfirm}
            disabled={loading}
          >
            {loading ? <Spinner size="sm" /> : 'Confirmar cierre'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* =============================
          Modal Cancelación
      ============================= */}
      <Modal
        show={showCancelModal}
        onHide={() => setShowCancelModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Cancelar ticket</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <textarea
            className="form-control"
            rows={3}
            placeholder="Motivo de cancelación"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            disabled={loading}
          />
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowCancelModal(false)}
            disabled={loading}
          >
            Volver
          </Button>

          <Button
            variant="danger"
            onClick={handleCancelConfirm}
            disabled={loading}
          >
            {loading ? <Spinner size="sm" /> : 'Confirmar cancelación'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
