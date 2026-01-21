// ================================
// Tickets API — Dominio real v2.0.0
// Normalizada y defensiva (FRONT)
// ================================

import http from './http';
import type { Ticket } from '@/types/ticket-types/ticket.types';
import type { ImpactLevel, TicketStatus } from '@/types/enums';

/* ======================================================
   HELPERS — NORMALIZACIÓN GLOBAL
====================================================== */

/**
 * Extrae el payload real desde respuestas tipo:
 * - Ticket
 * - { data: Ticket }
 * - { success: true, data: Ticket }
 */
function extractData<T>(response: any): T {
  if (response?.data?.data !== undefined) {
    return response.data.data;
  }

  if (response?.data !== undefined) {
    return response.data;
  }

  return response;
}

/**
 * Valida IDs numéricos antes de golpear backend
 */
function assertValidId(id: number): void {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error(`ID inválido (${id})`);
  }
}

/* ======================================================
   QUERY PARAMS — GET /tickets
====================================================== */

export interface GetTicketsParams {
  scope?: 'mine' | 'all';
  status?: TicketStatus;
  impact?: ImpactLevel;
  code?: string;
  rfc?: string;
  from?: string;
  to?: string;
  search?: string;
}

/* ======================================================
   CREATE — POST /tickets
====================================================== */

export interface CreateTicketPayload {
  // CLIENTE / SERVICIO
  clientRfc: string;
  serviceContractId: number;

  // INCIDENTE
  impactLevel: ImpactLevel;
  problemDescription: string;
  eventLocation?: string;
  estimatedStart?: string;

  // INFORMACIÓN GENERAL
  requestedBy?: string;
  contactInfo?: string;
}

/* ======================================================
   UPDATE INFO — PATCH /tickets/:id
   (NO cambia estado)
====================================================== */

export interface UpdateTicketPayload {
  requestedBy?: string;
  contactInfo?: string;

  impactLevel?: ImpactLevel;
  problemDescription?: string;
  eventLocation?: string;
  estimatedStart?: string;

  initialFindings?: string;
  probableRootCause?: string;

  actionsTaken?: string;
  additionalNotes?: string;
  correctiveAction?: boolean;
}

/* ======================================================
   API CALLS
====================================================== */

/**
 * LISTADO DE TICKETS
 */
export const getTickets = async (
  params?: GetTicketsParams,
): Promise<Ticket[]> => {
  const response = await http.get('/tickets', { params });

  const data = extractData<Ticket[]>(response);

  return Array.isArray(data) ? data : [];
};

/**
 * DETALLE DE TICKET
 */
export const getTicketById = async (id: number): Promise<Ticket> => {
  assertValidId(id);

  const response = await http.get(`/tickets/${id}`);

  return extractData<Ticket>(response);
};

/**
 * CREAR TICKET
 */
export const createTicket = async (
  payload: CreateTicketPayload,
): Promise<Ticket> => {
  const response = await http.post('/tickets', payload);

  return extractData<Ticket>(response);
};

/**
 * UPDATE DE INFORMACIÓN (NO STATUS)
 */
export const updateTicket = async (
  id: number,
  payload: UpdateTicketPayload,
): Promise<Ticket> => {
  assertValidId(id);

  const response = await http.patch(`/tickets/${id}`, payload);

  return extractData<Ticket>(response);
};

/* ======================================================
   ACCIONES DE DOMINIO (STATUS)
====================================================== */

/**
 * OPEN → RESOLVED
 */
export const resolveTicket = async (id: number): Promise<Ticket> => {
  assertValidId(id);

  const response = await http.patch(`/tickets/${id}/resolve`);

  return extractData<Ticket>(response);
};

/**
 * RESOLVED → CLOSED
 */
export const closeTicket = async (id: number): Promise<Ticket> => {
  assertValidId(id);

  const response = await http.patch(`/tickets/${id}/close`);

  return extractData<Ticket>(response);
};

/**
 * OPEN / RESOLVED → CANCELLED
 * reason obligatorio (backend)
 */
export const cancelTicket = async (
  id: number,
  reason: string,
): Promise<Ticket> => {
  assertValidId(id);

  if (!reason || !reason.trim()) {
    throw new Error('La cancelación requiere una justificación');
  }

  const response = await http.patch(
    `/tickets/${id}/cancel`,
    { reason },
  );

  return extractData<Ticket>(response);
};
