// src/pages/Tickets/TicketView.tsx

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Button,
  Badge,
  Spinner,
  Alert,
} from 'react-bootstrap';

import { getTicketById } from '@/api/tickets.api';
import { useAuth } from '@/auth/useAuth';

import type { Ticket } from '@/types/ticket-types/ticket.types';
import type { TicketStatus } from '@/types/enums';

import siteLogo from '@/assets/datra-logo.png';
import './TicketView.css';

/* =============================
   UI ONLY
============================= */
const STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: 'Abierto',
  RESOLVED: 'Resuelto',
  CLOSED: 'Cerrado',
  CANCELLED: 'Cancelado',
};

const STATUS_VARIANTS: Record<TicketStatus, string> = {
  OPEN: 'secondary',
  RESOLVED: 'success',
  CLOSED: 'dark',
  CANCELLED: 'danger',
};

const formatDate = (value?: string | null) =>
  value ? new Date(value).toLocaleString('es-MX') : '-';

export default function TicketView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, status } = useAuth();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* =============================
     LOAD
  ============================== */
  useEffect(() => {
    if (status !== 'authenticated' || !id) return;

    setLoading(true);
    setError(null);

    getTicketById(Number(id))
      .then(setTicket)
      .catch(() => setError('No se pudo cargar el ticket'))
      .finally(() => setLoading(false));
  }, [id, status]);

  if (status !== 'authenticated') return null;

  if (loading) {
    return (
      <Card className="ticket-view loading p-4 text-center">
        <Spinner animation="border" />
        <p className="mt-2">Cargando ticket…</p>
      </Card>
    );
  }

  if (!ticket || !user) {
    return (
      <Card className="ticket-view error p-4">
        <Alert variant="danger">
          {error ?? 'Ticket no encontrado'}
        </Alert>
        <Button
          variant="outline-secondary"
          onClick={() => navigate('/tickets')}
        >
          Volver
        </Button>
      </Card>
    );
  }

  /* =============================
     DOMINIO
  ============================== */
  const isTerminal =
    ticket.status === 'CLOSED' ||
    ticket.status === 'CANCELLED';

  /**
   * Editar:
   * - Visible para TODOS los roles
   * - Bloqueado solo si el ticket es terminal
   */
  const canEdit = !isTerminal;

  const handleExportPdf = () => {
    window.print();
  };

  /* =============================
     RENDER
  ============================== */
  return (
    <div className="ticket-view-wrapper">
      {/* ACCIONES */}
      <div className="ticket-view-actions">
        <div className="left-actions">
          <Button
            variant="outline-secondary"
            onClick={() => navigate('/tickets')}
          >
            Volver
          </Button>

          <Button
            variant="outline-primary"
            onClick={handleExportPdf}
          >
            Exportar PDF
          </Button>
        </div>

        {canEdit && (
          <Button
            variant="primary"
            onClick={() =>
              navigate(`/tickets/${ticket.id}/edit`)
            }
          >
            Editar
          </Button>
        )}
      </div>

      <Card className="ticket-view shadow-sm printable-ticket">
        {/* HEADER */}
        <div className="ticket-header">
          <div className="ticket-header-left">
            <img
              src={siteLogo}
              alt="Datra"
              className="ticket-logo"
            />
            <div className="ticket-brand-text">
              <strong>DATRA</strong>
              <span>Internet & Data Transporting</span>
            </div>
          </div>

          <div className="ticket-header-right">
            <h2>{ticket.code}</h2>
            <Badge bg={STATUS_VARIANTS[ticket.status]}>
              {STATUS_LABELS[ticket.status]}
            </Badge>
          </div>
        </div>

        {/* CONTENIDO */}
        <div className="ticket-sections-grid">
          {/* INFO GENERAL */}
          <section className="ticket-section">
            <h5>Información general</h5>
            <p><strong>Origen:</strong> {ticket.source}</p>
            <p><strong>Impacto:</strong> {ticket.impactLevel}</p>
            {ticket.status === 'CLOSED' && (
              <p>
                <strong>Estado del servicio:</strong>{' '}
                {ticket.serviceStatus ?? '-'}
              </p>
            )}
          </section>

          {/* CLIENTE */}
          <section className="ticket-section">
            <h5>Cliente</h5>
            <p><strong>RFC:</strong> {ticket.client.rfc}</p>
            <p>
              <strong>Compañía:</strong>{' '}
              {ticket.client.companyName ?? '-'}
            </p>
            <p>
              <strong>Razón social:</strong>{' '}
              {ticket.client.businessName ?? '-'}
            </p>
            <p>
              <strong>Ubicación:</strong>{' '}
              {ticket.client.location ?? '-'}
            </p>
          </section>

          {/* SERVICIO */}
          <section className="ticket-section">
            <h5>Servicio</h5>
            <p>
              <strong>Contrato:</strong>{' '}
              {ticket.serviceContract.name}
            </p>
            <p>
              <strong>Prioridad:</strong>{' '}
              {ticket.serviceContract.priorityLevel}
            </p>
            <p>
              <strong>SLA:</strong>{' '}
              {ticket.serviceContract.slaHours} hrs
            </p>
          </section>

          {/* INCIDENTE */}
          <section className="ticket-section">
            <h5>Incidente</h5>
            <p><strong>Solicitante:</strong> {ticket.requestedBy ?? '-'}</p>
            <p><strong>Contacto:</strong> {ticket.contactInfo ?? '-'}</p>
            <p><strong>Ubicación del evento:</strong> {ticket.eventLocation ?? '-'}</p>
            <p><strong>Inicio estimado:</strong> {formatDate(ticket.estimatedStart)}</p>

            <p className="mt-2">
              <strong>Descripción del problema:</strong><br />
              <span className="text-muted">
                {ticket.problemDescription}
              </span>
            </p>
          </section>

          {/* DIAGNÓSTICO */}
          <section className="ticket-section">
            <h5>Diagnóstico</h5>
            <p>
              <strong>Hallazgos iniciales:</strong><br />
              <span className="text-muted">
                {ticket.initialFindings ?? '-'}
              </span>
            </p>
            <p>
              <strong>Causa raíz probable:</strong><br />
              <span className="text-muted">
                {ticket.probableRootCause ?? '-'}
              </span>
            </p>
          </section>

          {/* RESOLUCIÓN */}
          <section className="ticket-section">
            <h5>Resolución</h5>
            <p>
              <strong>Acciones realizadas:</strong><br />
              <span className="text-muted">
                {ticket.actionsTaken ?? '-'}
              </span>
            </p>
            <p>
              <strong>Notas adicionales:</strong><br />
              <span className="text-muted">
                {ticket.additionalNotes ?? '-'}
              </span>
            </p>
            <p>
              <strong>Acción correctiva aplicada:</strong>{' '}
              {ticket.correctiveAction == null
                ? '-'
                : ticket.correctiveAction
                ? 'Sí'
                : 'No'}
            </p>
          </section>

          {/* AUDITORÍA */}
          <section className="ticket-section">
            <h5>Auditoría</h5>
            <p><strong>Creado:</strong> {formatDate(ticket.createdAt)}</p>
            <p><strong>Abierto:</strong> {formatDate(ticket.openedAt)}</p>
            {ticket.resolvedAt && (
              <p><strong>Resuelto:</strong> {formatDate(ticket.resolvedAt)}</p>
            )}
            {ticket.closedAt && (
              <p><strong>Cerrado:</strong> {formatDate(ticket.closedAt)}</p>
            )}
            {ticket.cancelledAt && (
              <p><strong>Cancelado:</strong> {formatDate(ticket.cancelledAt)}</p>
            )}
            <p>
              <strong>Creado por:</strong>{' '}
              {ticket.createdBy?.name} ({ticket.createdBy?.email})
            </p>
            {ticket.closedBy && (
              <p><strong>Cerrado por:</strong> {ticket.closedBy.name}</p>
            )}
          </section>
        </div>
      </Card>
    </div>
  );
}
