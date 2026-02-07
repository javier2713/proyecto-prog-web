import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, TicketEventType } from '@prisma/client';

@Injectable()
export class TicketHistoryService {
  constructor(private readonly prisma: PrismaService) {}

  // ======================================================
  // CREATE (USO INTERNO)
  // ======================================================
  async create(data: Prisma.TicketHistoryCreateInput): Promise<void> {
    await this.prisma.ticketHistory.create({ data });
  }

  // ======================================================
  // FIND BY TICKET (EXISTENTE — NO TOCAR)
  // ======================================================
  async findByTicket(ticketId: number) {
    return this.prisma.ticketHistory.findMany({
      where: { ticketId },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        eventType: true,
        fromStatus: true,
        toStatus: true,
        performedById: true,
        metadata: true,
        createdAt: true,
      },
    });
  }

  // ======================================================
  // FIND GLOBAL (NUEVO — AUDITORÍA)
  // ======================================================
  async findGlobal(filters: {
    ticketId?: number;
    performedById?: number;
    code?: string;
    rfc?: string;
    from?: string;
    to?: string;
    eventType?: TicketEventType;
  }) {
    const where: Prisma.TicketHistoryWhereInput = {};
    if (filters.performedById) {
      where.performedById = filters.performedById;
    }

    if (filters.ticketId) {
      where.ticketId = filters.ticketId;
    }

    if (filters.eventType) {
      where.eventType = filters.eventType;
    }

    if (filters.from || filters.to) {
      where.createdAt = {};
      if (filters.from) where.createdAt.gte = new Date(filters.from);
      if (filters.to) where.createdAt.lte = new Date(filters.to);
    }

    // Filtros por relaciones (ticket → cliente)
    if (filters.code || filters.rfc || filters.performedById) {
      where.ticket = {
        ...(filters.code && {
          code: {
            contains: filters.code,
            mode: 'insensitive',
          },
        }),
        ...(filters.rfc && {
          clientRfc: {
            contains: filters.rfc,
            mode: 'insensitive',
          },
        }),
        ...(filters.performedById && {
          UserId: {
            contains: filters.performedById,
            mode: 'insensitive',
          },
        }),
      };
    }

    return this.prisma.ticketHistory.findMany({
      where,
      orderBy: { createdAt: 'desc' }, // auditoría humana
      select: {
        id: true,
        ticketId: true,
        eventType: true,
        fromStatus: true,
        toStatus: true,
        performedById: true,
        metadata: true,
        createdAt: true,

        // Contexto mínimo para UI
        ticket: {
          select: {
            code: true,
            clientRfc: true,
          },
        },
        performedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }
}
