import { useState } from 'react';
import { Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

import { createTicket } from '@/api/tickets.api';
import TicketForm from '@/components/Tickets/TicketForm';

import type { CreateTicketDTO } from '@/types/ticket-types/ticket.dto';
import { ImpactLevel } from '@/types/enums';

export default function TicketCreate() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  /* =============================
     INITIAL VALUES (CREATE)
     → Debe contener TODO lo visible
  ============================== */
  const initialValues: CreateTicketDTO = {
    // CLIENTE / SERVICIO
    clientRfc: '',
    serviceContractId: undefined as unknown as number,

    // INFORMACIÓN GENERAL
    requestedBy: '',
    contactInfo: '',

    // INCIDENTE
    impactLevel: ImpactLevel.LOW,
    problemDescription: '',
    eventLocation: '',
    estimatedStart: new Date().toISOString(),
  };

  return (
    <Card className="p-4 shadow-sm">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">Crear Ticket</h4>

        <Button
          variant="outline-secondary"
          onClick={() => navigate('/tickets')}
          disabled={submitting}
        >
          Volver
        </Button>
      </div>

      <TicketForm
        mode="create"
        initialValues={initialValues}
        submitting={submitting}
        onSubmit={async (values) => {
          try {
            setSubmitting(true);

            /* =============================
               PAYLOAD FINAL (DTO LIMPIO)
               → 1:1 con CreateTicketDto
            ============================== */
            const payload: CreateTicketDTO = {
              // CLIENTE / SERVICIO (obligatorios)
              clientRfc: values.clientRfc!.trim(),
              serviceContractId: values.serviceContractId!,

              // INFORMACIÓN GENERAL
              requestedBy:
                values.requestedBy?.trim() || undefined,
              contactInfo:
                values.contactInfo?.trim() || undefined,

              // INCIDENTE
              impactLevel: values.impactLevel!,
              problemDescription:
                values.problemDescription!.trim(),

              eventLocation:
                values.eventLocation?.trim() || undefined,

              estimatedStart:
                values.estimatedStart || undefined,
            };

            await createTicket(payload);
            navigate('/tickets');
          } finally {
            setSubmitting(false);
          }
        }}
      />
    </Card>
  );
}
