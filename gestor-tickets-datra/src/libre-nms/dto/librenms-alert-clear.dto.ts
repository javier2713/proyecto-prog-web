import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsObject,
  IsISO8601,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class LibreNmsClearTimestampsDto {
  @IsISO8601()
  cleared_at!: string;
}

/**
 * ===============================
 * DTO — ALERT CLEAR
 * ===============================
 * LibreNMS notifica que la alerta dejó de estar activa
 * NO implica cierre automático del ticket
 */
export class LibreNmsAlertClearDto {
  // =========================
  // ALERTA
  // =========================

  @IsString()
  @IsNotEmpty()
  alert_id!: string;

  @IsString()
  @IsNotEmpty()
  alert_name!: string;

  @IsString()
  @IsNotEmpty()
  alert_state!: string; // recovered | cleared | resolved (string libre)

  // =========================
  // TIEMPOS
  // =========================

  @ValidateNested()
  @Type(() => LibreNmsClearTimestampsDto)
  timestamps!: LibreNmsClearTimestampsDto;

  // =========================
  // PAYLOAD CRUDO (AUDITORÍA)
  // =========================

  @IsOptional()
  @IsObject()
  raw_payload?: Record<string, unknown>;
}
