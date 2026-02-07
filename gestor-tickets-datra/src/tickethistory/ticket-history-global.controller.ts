import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TicketHistoryService } from './ticket-history.service';
import { TicketEventType } from '@prisma/client';

@Controller('ticket-history')
@UseGuards(JwtAuthGuard)
export class TicketHistoryGlobalController {
  constructor(private readonly ticketHistoryService: TicketHistoryService) {}

  // ======================================================
  // GET /ticket-history
  // AUDITORÍA GLOBAL (READ-ONLY)
  // ======================================================
  @Get()
  async findGlobal(
    @Query('ticketId') ticketId?: string,
    @Query('code') code?: string,
    @Query('rfc') rfc?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('eventType') eventType?: TicketEventType,
  ) {
    return this.ticketHistoryService.findGlobal({
      ticketId: ticketId ? Number(ticketId) : undefined,
      code,
      rfc,
      from,
      to,
      eventType,
    });
  }
}
