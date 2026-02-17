import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AppLogger } from '../common/logger/app.logger';

/**
 * Servicio encargado de validar la conexión a base de datos
 * al arrancar la aplicación con reintentos y backoff exponencial.
 *
 * Si la conexión falla después de N intentos, la aplicación
 * falla el bootstrap y no inicia.
 */
@Injectable()
export class DbConnectionService implements OnModuleInit {
  private readonly logger = new Logger('DbConnectionService');
  private readonly retryAttempts = parseInt(
    process.env.DB_RETRY_ATTEMPTS || '5',
    10,
  );
  private readonly retryDelayMs = parseInt(
    process.env.DB_RETRY_DELAY || '5000',
    10,
  );

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Ciclo de vida de módulo: valida BD al inicializar
   */
  async onModuleInit() {
    await this.verifyConnection();
  }

  /**
   * Verifica conexión a BD con reintentos y backoff exponencial
   */
  private async verifyConnection(): Promise<void> {
    let attempts = 0;

    while (attempts < this.retryAttempts) {
      try {
        attempts++;

        AppLogger.log(
          `Verificando conexión a base de datos... (intento ${attempts}/${this.retryAttempts})`,
          {
            environment: process.env.NODE_ENV,
            databaseUrl: process.env.DATABASE_URL?.split('@')[1] || 'unknown',
          },
        );

        // Query mínima para verificar conectividad
        await this.prisma.$queryRaw`SELECT 1`;

        AppLogger.log('✅ Conexión a base de datos verificada exitosamente', {
          attempts,
          timestamp: new Date().toISOString(),
        });

        return;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error';

        const isLastAttempt = attempts >= this.retryAttempts;

        AppLogger.error(
          `❌ Error conectando a base de datos (intento ${attempts}/${this.retryAttempts})`,
          {
            error: message,
            stack: error instanceof Error ? error.stack : undefined,
            nextRetryIn: isLastAttempt
              ? 'NO REINTENTOS'
              : `${this.retryDelayMs * attempts}ms`,
            attempt: attempts,
            maxAttempts: this.retryAttempts,
          },
        );

        if (isLastAttempt) {
          const fatalError = new Error(
            `Fatal: Failed to connect to database after ${this.retryAttempts} attempts. ` +
              `Service cannot start. Error: ${message}`,
          );
          AppLogger.error('🔴 DATABASE CONNECTION FATAL ERROR', {
            error: message,
            attempts,
            environment: process.env.NODE_ENV,
          });
          throw fatalError;
        }

        // Backoff exponencial: esperar 5s, 10s, 15s, 20s, 25s
        const delayMs = this.retryDelayMs * attempts;
        await this.sleep(delayMs);
      }
    }
  }

  /**
   * Helper: Sleep con Promise
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
