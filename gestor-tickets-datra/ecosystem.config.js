/**
 * PM2 Ecosystem Configuration
 * Producción: Ubuntu Server 22.04
 * Aplicación: Gestor de Tickets DATRA v2.0.0
 */

module.exports = {
  apps: [
    {
      // ========================================
      // IDENTIFICACIÓN
      // ========================================
      name: 'gestor-tickets',
      script: './dist/main.js',
      cwd: '/opt/gestor-tickets-backend',

      // ========================================
      // CLUSTERING Y INSTANCIAS
      // ========================================
      // Usar 2 instancias para on-prem estable
      // Alternativa: instances: 'max' para usar todos los cores
      instances: 2,
      exec_mode: 'cluster',

      // ========================================
      // LÍMITES DE RECURSOS
      // ========================================
      max_memory_restart: '512M', // Reiniciar si supera 512 MB

      // ========================================
      // REINTENTOS Y RECUPERACIÓN
      // ========================================
      // Delay entre reintentos de crash
      restart_delay: 4000,

      // Máximo de restarts en 15 segundos antes de dar por perdido
      max_restarts: 5,
      min_uptime: '10s',

      // ========================================
      // GRACEFUL SHUTDOWN
      // ========================================
      // Esperar 30s para graceful shutdown antes de kill -9
      kill_timeout: 30000,

      // Timeout para escuchar en puerto
      listen_timeout: 3000,

      // ========================================
      // VARIABLES DE ENTORNO
      // ========================================
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        LOG_LEVEL: 'info',
      },

      // ========================================
      // LOGGING
      // ========================================
      output: '/var/log/pm2/gestor-tickets-out.log',
      error: '/var/log/pm2/gestor-tickets-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,

      // ========================================
      // WATCH MODE (DESHABILITAR EN PROD)
      // ========================================
      watch: false,

      // ========================================
      // IGNORE PATTERNS
      // ========================================
      ignore_watch: [
        'node_modules',
        'logs',
        '.git',
        'dist',
        '.env',
      ],

      // ========================================
      // CARACTERÍSTICAS
      // ========================================
      autorestart: true,
      force_kill: true,
      increment_var: 'PORT',

      // ========================================
      // HEALTH CHECK (PM2+)
      // ========================================
      health_check: {
        url: 'http://127.0.0.1:3000/health',
        timeout: 5000,
        interval: 30000, // Cada 30 segundos
      },

      // ========================================
      // ERROR HANDLING
      // ========================================
      max_restarts: 5,
      min_uptime: '10s',
    },
  ],

  // ========================================
  // DEPLOY CONFIGURATION (Git deployment)
  // ========================================
  deploy: {
    production: {
      user: 'tickets',
      host: 'tickets.empresa.local',
      ref: 'origin/main',
      repo: 'git@github.com:empresa/gestor-tickets-backend.git',
      path: '/opt/gestor-tickets-backend',
      'post-deploy':
        'npm install && npm run build && pm2 reload ecosystem.config.js --env production',
      'pre-deploy-local': '',
    },
  },
};
