import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { AdminImportClientsService } from './admin-import-clients.service';
import {
  ClientServiceCsvParser,
  ParsedClientServiceRow,
} from './csv/client-service.parser';
import { ClientServiceValidator } from './csv/client-service.validator';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';

interface UploadedCsvFile {
  buffer: Buffer;
}

/**
 * Type guard:
 * Garantiza que data !== null
 */
function isParsedValidRow(
  row: ParsedClientServiceRow,
): row is ParsedClientServiceRow & {
  data: NonNullable<ParsedClientServiceRow['data']>;
} {
  return row.data !== null;
}

@Controller('admin/import-clients')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminImportClientsController {
  constructor(private readonly importService: AdminImportClientsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  async importClients(@UploadedFile() file: unknown) {
    // =========================
    // File validation
    // =========================
    if (!file || typeof file !== 'object' || !('buffer' in file)) {
      throw new BadRequestException('CSV file is required');
    }

    const csvFile = file as UploadedCsvFile;

    if (!Buffer.isBuffer(csvFile.buffer) || csvFile.buffer.length === 0) {
      throw new BadRequestException('Empty CSV file');
    }

    // =========================
    // Parse CSV (NO throw)
    // =========================
    const parsed = ClientServiceCsvParser.parse(csvFile.buffer);

    if (parsed.length === 0) {
      return {
        summary: {
          totalRows: 0,
          validRows: 0,
          invalidRows: 0,
          clientsUpserted: 0,
          serviceContractsUpserted: 0,
        },
        errors: [],
      };
    }

    // =========================
    // Parser errors
    // =========================
    const parserErrors = parsed
      .filter((r) => r.data === null)
      .map((r) => ({
        row: r.rowNumber,
        reason: r.error ?? 'CSV_PARSE_ERROR',
      }));

    // =========================
    // Parsed valid rows (TYPE SAFE)
    // =========================
    const validParsedRows = parsed.filter(isParsedValidRow);

    // =========================
    // Domain validation
    // =========================
    const validationResult = ClientServiceValidator.validate(validParsedRows);

    // =========================
    // Persist
    // =========================
    let importResult = {
      clientsUpserted: 0,
      serviceContractsUpserted: 0,
    };

    if (validationResult.validRows.length > 0) {
      importResult = await this.importService.importValidatedRows(
        validationResult.validRows,
      );
    }

    // =========================
    // Final response (ALWAYS)
    // =========================
    return {
      summary: {
        totalRows: parsed.length,
        validRows: validationResult.validRows.length,
        invalidRows: parserErrors.length + validationResult.errors.length,
        ...importResult,
      },
      errors: [...parserErrors, ...validationResult.errors],
    };
  }
}
