import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';

import { LibreNmsService } from './libre-nms.service';
import { LibreNmsCreateTicketDto } from './dto/librenms-create-ticket.dto';
import { LibreNmsAlertClearDto } from './dto/librenms-alert-clear.dto';

import { LibreNmsGuard } from './guards/librenms.guard';

@Controller('integrations/librenms')
@UseGuards(LibreNmsGuard)
export class LibreNmsController {
  constructor(private readonly libreNmsService: LibreNmsService) {}

  // ======================================================
  // ALERTA ACTIVA (FIRING)
  // ======================================================
  // ✔ LibreNMS notifica anomalía
  // ✔ Se crea ticket técnico automático
  // ✔ Idempotente
  // ======================================================
  @Post('alert')
  @HttpCode(HttpStatus.ACCEPTED)
  async registerAlert(
    @Body() dto: LibreNmsCreateTicketDto,
  ): Promise<{ status: 'accepted' }> {
    await this.libreNmsService.registerAlert(dto);
    return { status: 'accepted' };
  }

  // ======================================================
  // ALERTA RECUPERADA / CLEARED
  // ======================================================
  // ✔ Solo auditoría
  // ✔ NO cierra ticket
  // ✔ NO cambia estado
  // ======================================================
  @Post('alert/clear')
  @HttpCode(HttpStatus.ACCEPTED)
  async alertClear(
    @Body() dto: LibreNmsAlertClearDto,
  ): Promise<{ status: 'accepted' }> {
    await this.libreNmsService.alertClear(dto);
    return { status: 'accepted' };
  }
}
