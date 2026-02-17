import pino, { Logger } from 'pino';
import path from 'path';
import fs from 'fs';

const isProduction = process.env.NODE_ENV === 'production';

// Crear directorio de logs si no existe
const logsDir = process.env.LOG_DIR || path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Construir destino/transport de forma segura y documentada
const transportOrDest: unknown = isProduction
  ? pino.destination({ dest: path.join(logsDir, 'app.log'), sync: false })
  : pino.transport({
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'HH:mm:ss Z',
        singleLine: false,
        ignore: 'pid,hostname',
        messageFormat: '{levelLabel} {msg}',
      },
    });

// Cast controlado: `transportOrDest` es `unknown` y lo adaptamos al tipo
// esperado por `pino` como segundo parámetro. Esto evita `any` y mantiene
// una decisión explícita de tipado localizada.
const writer = transportOrDest as Parameters<typeof pino>[1];

export const pinoLogger: Logger = pino(
  {
    level: process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug'),
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: {
      paths: [
        'password',
        'Authorization',
        'x-librenms-token',
        'JWT_SECRET',
        'LIBRENMS_TOKEN',
        'DATABASE_URL',
      ],
      censor: '***REDACTED***',
    },
    formatters: {
      level: (label: string) => {
        return { level: label };
      },
    },
  },
  writer,
);

/**
 * Log rotation wrapper
 * Llamar periódicamente desde cron o PM2
 */
export function rotateLogs() {
  const timestamp = new Date().toISOString().split('T')[0];
  const logFile = path.join(logsDir, 'app.log');
  const archiveName = path.join(logsDir, `app.log.${timestamp}`);

  if (fs.existsSync(logFile)) {
    fs.copyFileSync(logFile, archiveName);
    fs.truncateSync(logFile, 0);
  }
}

export default pinoLogger;
