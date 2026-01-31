import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { LibreNmsAlertUpdateDto } from './dto/librenms-alert-update.dto';

import { LibreNmsService } from './libre-nms.service';
import { LibreNmsCreateTicketDto } from './dto/librenms-create-ticket.dto';
import { LibreNmsAlertClearDto } from './dto/librenms-alert-clear.dto';

import { LibreNmsGuard } from './guards/librenms.guard';
import { Public } from 'src/auth/public.decorator';

@Public()
@Controller('integrations/librenms')
export class LibreNmsController {
  constructor(private readonly libreNmsService: LibreNmsService) {}

  // ======================================================
  // ALERTA ACTIVA (FIRING)
  // ======================================================
  // ✔ LibreNMS notifica alerta activa
  // ✔ Persistencia idempotente
  // ✔ NO crea tickets
  // ======================================================
  @UseGuards(LibreNmsGuard)
  @Post('alert')
  @HttpCode(HttpStatus.ACCEPTED)
  async registerAlert(
    @Body() dto: LibreNmsCreateTicketDto,
  ): Promise<{ status: 'accepted' }> {
    await this.libreNmsService.registerAlert(dto);
    return { status: 'accepted' };
  }

  // ======================================================
  // ALERTAS ACTIVAS (UI)
  // ======================================================
  // ✔ Campana / dashboard
  // ✔ Solo alertas no resueltas
  // ======================================================
  @Get('alerts/active')
  @HttpCode(HttpStatus.OK)
  async getActiveAlerts() {
    return this.libreNmsService.getActiveAlerts();
  }

  // ======================================================
  // ACTUALIZAR ALERTA (UI)
  // ======================================================
  // ✔ Marcar como leída
  // ✔ Marcar como resuelta
  // ======================================================
  @Patch('alerts/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async updateAlert(
    @Param('id') id: string,
    @Body() dto: LibreNmsAlertUpdateDto,
  ): Promise<void> {
    await this.libreNmsService.updateAlert(id, dto);
  }

  // ======================================================
  // ALERTA RECUPERADA / CLEARED
  // ======================================================
  // ✔ Marca alerta como resuelta
  // ✔ Solo auditoría
  // ✔ NO impacta tickets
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
