import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import type { Response } from 'express';
import { Public } from '../auth/public.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { AppLogger } from '../common/logger/app.logger';

@Controller('health')
export class HealthController {
  private readonly startTime = Date.now();

  constructor(private readonly prisma: PrismaService) {}

  /**
   * GET /health
   * Endpoint de salud integral
   * Verifica: API alive, DB connected, uptime, memory usage
   * Usado por: reverse proxy, health checks, monitoring
   */
  @Get()
  @Public()
  async check(@Res() res: Response) {
    const uptime = Math.floor((Date.now() - this.startTime) / 1000);
    const timestamp = new Date().toISOString();

    try {
      // Verificar conexión a base de datos
      await this.prisma.$queryRaw`SELECT 1`;

      const response = {
        status: 'healthy',
        timestamp,
        uptime,
        version: process.env.APP_VERSION || '2.0.0',
        environment: process.env.NODE_ENV || 'unknown',
        database: 'connected',
        checks: {
          postgres: 'ok',
          memory: this.getMemoryUsage(),
        },
      };

      return res.status(HttpStatus.OK).json(response);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';

      AppLogger.error('Health check failed - DB connection error', {
        error: errorMsg,
        uptime,
        timestamp,
      });

      return res.status(HttpStatus.SERVICE_UNAVAILABLE).json({
        status: 'unhealthy',
        timestamp,
        uptime,
        version: process.env.APP_VERSION || '2.0.0',
        environment: process.env.NODE_ENV || 'unknown',
        database: 'disconnected',
        error: errorMsg,
        checks: {
          postgres: 'error',
          memory: this.getMemoryUsage(),
        },
      });
    }
  }

  /**
   * GET /health/ready
   * Readiness probe
   * 200 si ready para recibir tráfico
   * 503 si no listo
   * Usado por: Kubernetes, load balancers, Nginx
   */
  @Get('ready')
  @Public()
  async ready(@Res() res: Response) {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return res.status(HttpStatus.OK).json({
        ready: true,
        timestamp: new Date().toISOString(),
      });
    } catch {
      // Error capturado; no exponemos detalles en la respuesta por seguridad
      // y porque siempre devolvemos el mismo payload 503 para readiness.
      return res.status(HttpStatus.SERVICE_UNAVAILABLE).json({
        ready: false,
        error: 'Database not accessible',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * GET /health/live
   * Liveness probe
   * 200 si el proceso está vivo
   * Usado por: PM2, Docker, Kubernetes
   */
  @Get('live')
  @Public()
  live(@Res() res: Response) {
    return res.status(HttpStatus.OK).json({
      alive: true,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Helper: Obtener información de memoria
   */
  private getMemoryUsage() {
    const usage = process.memoryUsage();

    return {
      rss: `${Math.round(usage.rss / 1024 / 1024)} MB`,
      heapUsed: `${Math.round(usage.heapUsed / 1024 / 1024)} MB`,
      heapTotal: `${Math.round(usage.heapTotal / 1024 / 1024)} MB`,
      external: `${Math.round(usage.external / 1024 / 1024)} MB`,
      heapPercentage: `${Math.round((usage.heapUsed / usage.heapTotal) * 100)}%`,
    };
  }
}
