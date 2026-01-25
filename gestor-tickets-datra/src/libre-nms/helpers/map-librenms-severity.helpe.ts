import { ImpactLevel } from '@prisma/client';

/**
 * ===============================
 * LIBRENMS → IMPACT LEVEL
 * ===============================
 * Mapping defensivo y estable
 */
export function mapLibreNmsSeverityToImpactLevel(
  severity?: string,
): ImpactLevel {
  if (!severity) {
    return ImpactLevel.INFO;
  }

  switch (severity.toLowerCase()) {
    case 'critical':
    case 'crit':
    case 'down':
      return ImpactLevel.CRITICAL;

    case 'high':
    case 'major':
      return ImpactLevel.HIGH;

    case 'warning':
    case 'warn':
      return ImpactLevel.MEDIUM;

    case 'low':
    case 'minor':
      return ImpactLevel.LOW;

    case 'info':
    case 'ok':
    case 'clear':
    case 'resolved':
      return ImpactLevel.INFO;

    default:
      // Cualquier cosa desconocida NO debe escalar
      return ImpactLevel.INFO;
  }
}
