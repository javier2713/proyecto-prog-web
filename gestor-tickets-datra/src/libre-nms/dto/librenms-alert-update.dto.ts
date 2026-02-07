import { IsBoolean, IsOptional } from 'class-validator';

/**
 * ===============================
 * DTO — ALERT UPDATE (UI)
 * ===============================
 * El usuario gestiona la alerta
 */
export class LibreNmsAlertUpdateDto {
  @IsOptional()
  @IsBoolean()
  read?: boolean;

  @IsOptional()
  @IsBoolean()
  resolved?: boolean;
}
