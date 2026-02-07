// src/pages/Tickets/TicketEdit.tsx

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Spinner, Alert } from 'react-bootstrap';

import { getTicketById, updateTicket } from '@/api/tickets.api';
import TicketForm from '@/components/Tickets/TicketForm';
import TicketEditStatus from '@/components/Tickets/TicketEditStatus';

import type { Ticket } from '@/types/ticket-types/ticket.types';
import type { UpdateTicketDTO } from '@/types/ticket-types/ticket.dto';

/* =============================
   Utils
============================= */
const cleanUpdatePayload = (
  values: UpdateTicketDTO,
): UpdateTicketDTO => {
  const cleaned: UpdateTicketDTO = {};

  (Object.entries(values) as [
    keyof UpdateTicketDTO,
    unknown,
  ][]).forEach(([key, value]) => {
    if (value === '') return;
    if (value === null) return;
    cleaned[key] = value as any;
  });

  return cleaned;
};

export default function TicketEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ticketId = Number(id);
  const isValidId = Number.isInteger(ticketId) && ticketId > 0;

  const loadTicket = async () => {
    if (!isValidId) {
      setError('ID de ticket inválido');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getTicketById(ticketId);
      setTicket(data);
    } catch {
      setError('No se pudo cargar el ticket');
      setTicket(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTicket();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <Card className="p-4 text-center">
        <Spinner />
      </Card>
    );
  }

  if (!ticket) {
    return (
      <Card className="p-4">
        <Alert variant="danger">
          {error ?? 'Ticket no encontrado'}
        </Alert>
        <Button onClick={() => navigate('/tickets')}>
          Volver
        </Button>
      </Card>
    );
  }

  /* =============================
     INITIAL VALUES
  ============================== */
  const initialValues: UpdateTicketDTO = {
    // SOLO LECTURA (pero presentes)
    clientRfc: ticket.clientRfc,
    serviceContractId: ticket.serviceContractId,
    impactLevel: ticket.impactLevel,
    problemDescription: ticket.problemDescription,

    // EDITABLES
    requestedBy: ticket.requestedBy ?? '',
    contactInfo: ticket.contactInfo ?? '',
    eventLocation: ticket.eventLocation ?? '',
    estimatedStart: ticket.estimatedStart ?? '',

    initialFindings: ticket.initialFindings ?? '',
    probableRootCause: ticket.probableRootCause ?? '',
    actionsTaken: ticket.actionsTaken ?? '',
    additionalNotes: ticket.additionalNotes ?? '',
    correctiveAction: ticket.correctiveAction ?? false,
  };

  return (
    <Card className="p-4 shadow-sm">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">
          Editar Ticket {ticket.code}
        </h4>
        <Button
          variant="outline-secondary"
          onClick={() => navigate(`/tickets/${ticket.id}`)}
        >
          Volver
        </Button>
      </div>

      <TicketForm
        mode="edit"
        initialValues={initialValues}
        submitting={saving}
        onSubmit={async (values) => {
          try {
            setSaving(true);

            const payload = cleanUpdatePayload(values);

            // 🔥 DOMINIO CLARO:
            // Cada edición actualiza la fecha/hora del evento
            payload.estimatedStart = new Date().toISOString();

            await updateTicket(ticket.id, payload);
            await loadTicket();
          } catch {
            setError('No se pudo guardar el ticket');
          } finally {
            setSaving(false);
          }
        }}
      />

      <TicketEditStatus
        ticketId={ticket.id}
        status={ticket.status}
        onActionCompleted={loadTicket}
      />
    </Card>
  );
}
