// src/pages/History/History.tsx
import { useEffect, useMemo, useState } from 'react';
import {
  Card,
  Spinner,
  Alert,
  Form,
  Row,
  Col,
  Button,
} from 'react-bootstrap';

import { getGlobalTicketHistory } from '@/api/ticket-history.api';
import { useAuth } from '@/auth/useAuth';

import type { TicketHistory } from '@/types/ticket-history-types/ticket-history-ui.types';
import type { TicketEventType, TicketStatus } from '@/types/enums';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import './History.css';

/* =============================
   LABELS
============================= */

const STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: 'Abierto',
  RESOLVED: 'Resuelto',
  CLOSED: 'Cerrado',
  CANCELLED: 'Cancelado',
};

const EVENT_LABELS: Record<TicketEventType, string> = {
  CREATED: 'Ticket creado',
  STATUS_CHANGED: 'Cambio de estado',
  CLOSED: 'Ticket cerrado',
  CANCELLED: 'Ticket cancelado',
  UPDATED: 'Información actualizada',
  COMMENT_ADDED: 'Comentario agregado',
  IMPORTED_FROM_LIBRENMS: 'Importado desde LibreNMS',
};

export default function History() {
  const { user } = useAuth();

  const [history, setHistory] = useState<TicketHistory[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* =============================
     FILTROS GLOBALES
  ============================== */
  const [code, setCode] = useState('');
  const [rfc, setRfc] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  /* =============================
     LOAD GLOBAL HISTORY
  ============================== */
  useEffect(() => {
    if (!user) return;

    const timeout = setTimeout(loadGlobalHistory, 400);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, rfc, from, to, user]);

  const loadGlobalHistory = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getGlobalTicketHistory({
        code: code || undefined,
        rfc: rfc || undefined,
        from: from || undefined,
        to: to || undefined,
      });

      setHistory(data);
      setSelectedTicketId(null);
    } catch {
      setError('Error al cargar historial global');
    } finally {
      setLoading(false);
    }
  };

  /* =============================
     DERIVED DATA
  ============================== */

  const tickets = useMemo(() => {
    const map = new Map<number, TicketHistory>();

    history.forEach(h => {
      if (!map.has(h.ticketId)) {
        map.set(h.ticketId, h);
      }
    });

    return Array.from(map.values());
  }, [history]);

  const selectedHistory = useMemo(
    () => history.filter(h => h.ticketId === selectedTicketId),
    [history, selectedTicketId],
  );

  /* =============================
     HELPERS
  ============================== */

  const formatDate = (date: string) =>
    new Date(date).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const renderMetadata = (metadata: any) =>
    metadata ? (
      <ul className="metadata-list">
        {Object.entries(metadata)
          .filter(([k]) => k !== 'version')
          .map(([k, v]) => (
            <li key={k}>
              <strong>{k}:</strong> {String(v)}
            </li>
          ))}
      </ul>
    ) : null;

  /* =============================
     EXPORTS (GLOBAL)
  ============================== */

  const exportCSV = () => {
    const headers = [
      'Fecha',
      'Ticket',
      'RFC',
      'Evento',
      'Estado Anterior',
      'Estado Nuevo',
      'Usuario',
    ];

    const rows = history.map(h => [
      formatDate(h.createdAt),
      h.ticketCode ?? h.ticketId,
      h.clientRfc ?? '',
      EVENT_LABELS[h.eventType] || h.eventType,
      h.fromStatus ? STATUS_LABELS[h.fromStatus] : '',
      h.toStatus ? STATUS_LABELS[h.toStatus] : '',
      h.performedBy?.name ?? '',
    ]);

    const csv =
      [headers, ...rows]
        .map(r => r.map(v => `"${v}"`).join(','))
        .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement('a'), {
      href: url,
      download: 'ticket-history.csv',
    }).click();
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text('Historial & Auditoría de Tickets', 14, 16);

    autoTable(doc, {
      startY: 22,
      head: [['Fecha', 'Ticket', 'RFC', 'Evento', 'Estado', 'Usuario']],
      body: history.map(h => [
        formatDate(h.createdAt),
        h.ticketCode ?? h.ticketId,
        h.clientRfc ?? '-',
        EVENT_LABELS[h.eventType] || h.eventType,
        h.fromStatus && h.toStatus
          ? `${STATUS_LABELS[h.fromStatus]} → ${STATUS_LABELS[h.toStatus]}`
          : '-',
        h.performedBy?.name ?? '-',
      ]),
    });

    doc.save('ticket-history.pdf');
  };

  if (!user) return null;

  /* =============================
     RENDER
  ============================== */

  return (
    <div className="history-page">
      <h2 className="mb-4">Historial & Auditoría</h2>

      {/* FILTROS */}
      <Card className="mb-4 shadow-sm">
        <Card.Body>
          <Row className="g-3">
            <Col md={3}>
              <Form.Control placeholder="Código ticket" value={code} onChange={e => setCode(e.target.value)} />
            </Col>
            <Col md={3}>
              <Form.Control placeholder="RFC cliente" value={rfc} onChange={e => setRfc(e.target.value)} />
            </Col>
            <Col md={3}>
              <Form.Control type="datetime-local" value={from} onChange={e => setFrom(e.target.value)} />
            </Col>
            <Col md={3}>
              <Form.Control type="datetime-local" value={to} onChange={e => setTo(e.target.value)} />
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* EXPORT */}
      <div className="d-flex justify-content-end gap-2 mb-3">
        <Button size="sm" variant="outline-secondary" onClick={exportCSV} disabled={!history.length}>CSV</Button>
        <Button size="sm" variant="outline-secondary" onClick={exportPDF} disabled={!history.length}>PDF</Button>
      </div>

      <Row className="g-4">
        {/* LISTA GLOBAL */}
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Body className="ticket-list">
              {loading && <Spinner />}
              {!loading && tickets.map(t => (
                <div
                  key={t.ticketId}
                  className={`ticket-item ${selectedTicketId === t.ticketId ? 'active' : ''}`}
                  onClick={() => setSelectedTicketId(t.ticketId)}
                >
                  <strong>{t.ticketCode ?? t.ticketId}</strong>
                  <div className="text-muted small">{t.clientRfc ?? '-'}</div>
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>

        {/* DETALLE */}
        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Body>
              {!selectedTicketId && <p className="text-muted text-center">Selecciona un ticket</p>}

              {selectedHistory.map(item => (
                <div key={item.id} className="history-item mb-4">
                  <div className="d-flex justify-content-between">
                    <strong>{EVENT_LABELS[item.eventType]}</strong>
                    <small>{formatDate(item.createdAt)}</small>
                  </div>

                  {item.fromStatus && item.toStatus && (
                    <div className="status-diff">
                      <span className="from">{STATUS_LABELS[item.fromStatus]}</span>
                      <span className="arrow">→</span>
                      <span className="to">{STATUS_LABELS[item.toStatus]}</span>
                    </div>
                  )}

                  {item.performedBy && (
                    <div className="text-muted small">Por: {item.performedBy.name}</div>
                  )}

                  {renderMetadata(item.metadata)}
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {error && <Alert variant="danger" className="mt-3">{error}</Alert>}
    </div>
  );
}
