import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule } from '@nestjs/swagger';
import type { INestApplication } from '@nestjs/common';
import { swaggerDocument } from '../docs-swagger/swagger';
import { AppLogger } from './common/logger/app.logger';

/**
 * Main Bootstrap Function
 * Inicializa la aplicación NestJS con:
 * - Logging estructurado
 * - Validación centralizada
 * - CORS configurado
 * - Swagger (solo en dev/staging)
 * - Graceful shutdown
 */
async function bootstrap() {
  try {
    const nodeEnv = process.env.NODE_ENV || 'development';

    // Validar NODE_ENV
    if (!['development', 'production', 'staging'].includes(nodeEnv)) {
      throw new Error(`❌ NODE_ENV inválido: ${nodeEnv}`);
    }

    const app = await NestFactory.create(AppModule);

    // ======================================================
    // SWAGGER / OPENAPI DOCUMENTATION
    // Solo en dev y staging, NO en production
    // ======================================================
    if (nodeEnv !== 'production') {
      SwaggerModule.setup('api-docs', app, swaggerDocument, {
        swaggerOptions: {
          persistAuthorization: true,
          displayOperationId: true,
          defaultModelsExpandDepth: 1,
        },
      });
      AppLogger.log('📚 Swagger documentación habilitada en /api-docs');
    } else {
      AppLogger.log('🔒 Swagger deshabilitado en production');
    }

    // ======================================================
    // CORS CONFIGURATION
    // ======================================================
    app.enableCors({
      origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-librenms-token'],
      credentials: true,
    });

    // ======================================================
    // GLOBAL VALIDATION PIPE
    // ======================================================
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );

    // ======================================================
    // ESCUCHAR EN PUERTO
    // ======================================================
    const PORT = process.env.PORT || 3000;

    await app.listen(PORT);

    // ======================================================
    // LOGGING DE ARRANQUE
    // ======================================================
    AppLogger.log('🚀 Servidor iniciado exitosamente', {
      port: PORT,
      environment: nodeEnv,
      version: process.env.APP_VERSION || '2.0.0',
      timestamp: new Date().toISOString(),
    });

    // Info adicional en development
    if (nodeEnv === 'development') {
      AppLogger.log(`📋 API disponible en http://localhost:${PORT}`);
      AppLogger.log(
        `📚 Documentación Swagger en http://localhost:${PORT}/api-docs`,
      );
      AppLogger.log(`❤️ Health check en http://localhost:${PORT}/health`);
    }

    // ======================================================
    // GRACEFUL SHUTDOWN HANDLING
    // ======================================================
    setupGracefulShutdown(app);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;

    AppLogger.error('❌ Error fatal al iniciar servidor', {
      error: message,
      stack,
      timestamp: new Date().toISOString(),
    });

    process.exit(1);
  }
}

/**
 * Configura manejo de señales para shutdown graceful
 * Permite que NestJS cierre conexiones limpias antes de exit
 */
function setupGracefulShutdown(app: INestApplication): void {
  const signals = ['SIGTERM', 'SIGINT'];
  let shuttingDown = false;

  signals.forEach((signal) => {
    process.on(signal, () => {
      void handleShutdownSignal(signal);
    });
  });

  async function handleShutdownSignal(signal: string): Promise<void> {
    if (shuttingDown) return; // Prevenir múltiples shutdowns

    shuttingDown = true;

    AppLogger.log(`📛 Señal ${signal} recibida. Iniciando cierre graceful...`, {
      signal,
      timestamp: new Date().toISOString(),
    });

    try {
      await app.close();
      AppLogger.log('✅ Aplicación cerrada correctamente', {
        signal,
        closedAt: new Date().toISOString(),
      });
      process.exit(0);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      AppLogger.error('❌ Error durante graceful shutdown', {
        error: message,
        signal,
      });
      process.exit(1);
    }
  }

  // Timeout de seguridad: fuerza salida si no cierra en 30s
  process.on('SIGTERM', () => {
    setTimeout(() => {
      if (!shuttingDown) {
        AppLogger.error(
          '⚠️ Forzando salida - timeout de graceful shutdown (30s)',
          {
            timestamp: new Date().toISOString(),
          },
        );
        process.exit(1);
      }
    }, 30000);
  });
}

void bootstrap();
