import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsObject,
  IsISO8601,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * ===============================
 * SUB-OBJETOS CONTROLADOS
 * ===============================
 */

export class LibreNmsDeviceDto {
  @IsString()
  @IsNotEmpty()
  hostname!: string;

  @IsString()
  @IsNotEmpty()
  ip!: string;

  @IsOptional()
  @IsString()
  location?: string;
}

export class LibreNmsServiceDto {
  @IsString()
  @IsNotEmpty()
  client_rfc!: string;

  @IsString()
  @IsNotEmpty()
  service_contract_name!: string;
}

export class LibreNmsTimestampsDto {
  @IsISO8601()
  detected_at!: string;
}

/**
 * ===============================
 * DTO PRINCIPAL
 * ===============================
 * Contrato de entrada LibreNMS
 */
export class LibreNmsCreateTicketDto {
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
  alert_severity!: string; // Se mapeará a ImpactLevel

  @IsString()
  @IsNotEmpty()
  alert_state!: string; // firing | recovered (se valida en service)

  // =========================
  // CONTEXTO
  // =========================

  @ValidateNested()
  @Type(() => LibreNmsDeviceDto)
  device!: LibreNmsDeviceDto;

  @ValidateNested()
  @Type(() => LibreNmsServiceDto)
  service!: LibreNmsServiceDto;

  @ValidateNested()
  @Type(() => LibreNmsTimestampsDto)
  timestamps!: LibreNmsTimestampsDto;

  // =========================
  // PAYLOAD CRUDO (AUDITORÍA)
  // =========================

  @IsOptional()
  @IsObject()
  raw_payload?: Record<string, unknown>;
}
