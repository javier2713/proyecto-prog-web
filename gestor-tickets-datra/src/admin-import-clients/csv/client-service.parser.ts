import { parse } from 'csv-parse/sync';
import { ClientServiceRow } from './client-service.types';
import { ServiceContractName } from '@prisma/client';

export interface ParsedClientServiceRow {
  rowNumber: number;
  data: ClientServiceRow | null;
  error?: string;
}

interface RawClientServiceCsvRow {
  clientRfc?: string;
  clientNumber?: string;
  companyName?: string;
  businessName?: string;
  location?: string;
  clientActive?: string | number | boolean;

  serviceName?: string;
  priorityLevel?: string | number;
  slaHours?: string | number;
  serviceActive?: string | number | boolean;
}

export class ClientServiceCsvParser {
  /**
   * CSV → objetos tipados
   * ❌ NO valida dominio
   * ❌ NUNCA lanza throw por fila
   */
  static parse(csvContent: string | Buffer): ParsedClientServiceRow[] {
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as unknown as RawClientServiceCsvRow[];

    const result: ParsedClientServiceRow[] = [];

    records.forEach((record, index) => {
      const rowNumber = index + 2;

      try {
        const row: ClientServiceRow = {
          // CLIENT
          clientRfc: this.requiredString(record.clientRfc),
          clientNumber: this.requiredString(record.clientNumber),
          companyName: this.optionalString(record.companyName),
          businessName: this.optionalString(record.businessName),
          location: this.optionalString(record.location),
          clientActive: this.parseBoolean(record.clientActive, true),

          // SERVICE
          serviceName: this.requiredString(
            record.serviceName,
          ) as ServiceContractName,
          priorityLevel: this.parseInt(record.priorityLevel),
          slaHours: this.parseInt(record.slaHours),
          serviceActive: this.parseBoolean(record.serviceActive, true),
        };

        result.push({ rowNumber, data: row });
      } catch (e) {
        result.push({
          rowNumber,
          data: null,
          error: e instanceof Error ? e.message : 'INVALID_ROW',
        });
      }
    });

    return result;
  }

  // =========================
  // HELPERS
  // =========================

  private static requiredString(value: unknown): string {
    if (typeof value !== 'string') throw new Error('Required field missing');
    const v = value.trim();
    if (!v) throw new Error('Empty string');
    return v;
  }

  private static optionalString(value: unknown): string | undefined {
    if (typeof value !== 'string') return undefined;
    const v = value.trim();
    return v || undefined;
  }

  private static parseInt(value: unknown): number {
    const num = typeof value === 'number' ? value : Number(value);
    if (!Number.isInteger(num)) throw new Error('Invalid integer');
    return num;
  }

  private static parseBoolean(value: unknown, def: boolean): boolean {
    if (value === undefined || value === null || value === '') return def;
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value === 1;
    if (typeof value === 'string') {
      const v = value.trim().toLowerCase();
      if (v === 'true' || v === '1') return true;
      if (v === 'false' || v === '0') return false;
    }
    throw new Error('Invalid boolean');
  }
}
