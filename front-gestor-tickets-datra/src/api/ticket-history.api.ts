// src/api/ticket-history.api.ts
import http from './http';

import type {
  TicketHistoryResponseDTO,
} from '@/types/ticket-history-types/ticket-history.dto';

import type {
  TicketHistory,
} from '@/types/ticket-history-types/ticket-history-ui.types';

/* =============================
   GET — /tickets/:id/history
============================= */

export const getTicketHistory = async (
  ticketId: number,
): Promise<TicketHistory[]> => {
  const response = await http.get(
    `/tickets/${ticketId}/history`,
  );

  /**
   * Normalización defensiva:
   * - Backend puede responder array directo
   * - O { success, data }
   */
  const rawData = Array.isArray(response.data)
    ? response.data
    : Array.isArray(response.data?.data)
    ? response.data.data
    : [];

  return rawData.map((dto: TicketHistoryResponseDTO) =>
    mapHistoryDtoToUi(dto, ticketId),
  );
};

/* =============================
   MAPPER — DTO → UI
============================= */

const mapHistoryDtoToUi = (
  dto: TicketHistoryResponseDTO,
  ticketId: number,
): TicketHistory => ({
  id: dto.id,

  ticketId,

  eventType: dto.eventType,

  fromStatus: dto.fromStatus,
  toStatus: dto.toStatus,

  performedById: dto.performedBy?.id ?? null,
  performedBy: dto.performedBy
    ? {
        id: dto.performedBy.id,
        name: dto.performedBy.name,
        email: dto.performedBy.email,
      }
    : null,

  metadata: dto.metadata ?? null,

  createdAt: dto.createdAt,
});
