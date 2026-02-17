#!/bin/bash

###############################################################################
# Script de Setup de PM2 para Producción
# Gestor de Tickets DATRA
# Ejecutar como: bash scripts/setup-pm2-production.sh
###############################################################################

set -e  # Exit si hay error

echo "🚀 Inicializando PM2 para producción..."

# ========================================
# 1. Instalar PM2 globalmente
# ========================================
echo "📦 Instalando PM2 globalmente..."
sudo npm install -g pm2

# ========================================
# 2. Crear directorio de logs
# ========================================
echo "📁 Creando directorio de logs para PM2..."
mkdir -p /var/log/pm2
sudo chown -R $(whoami):$(whoami) /var/log/pm2

# ========================================
# 3. Iniciar aplicación con ecosystem
# ========================================
echo "🎯 Iniciando aplicación con ecosystem.config.js..."
pm2 start ecosystem.config.js --env production

# ========================================
# 4. Guardar configuración PM2
# ========================================
echo "💾 Guardando configuración de PM2..."
pm2 save

# ========================================
# 5. Crear script de auto-start en systemd
# ========================================
echo "🔄 Configurando auto-start en systemd..."
pm2 startup systemd -u $(whoami) --hp $HOME

# ========================================
# 6. Habilitar servicio
# ========================================
echo "✅ Habilitando servicio pm2..."
sudo systemctl enable pm2-$(whoami)

# ========================================
# 7. Verificar estado
# ========================================
echo ""
echo "=========================================="
echo "✅ PM2 Setup completado"
echo "=========================================="
echo ""
echo "📊 Estado actual:"
pm2 status

echo ""
echo "📝 Comandos útiles:"
echo "  - Ver estado:        pm2 status"
echo "  - Ver logs:          pm2 logs gestor-tickets"
echo "  - Dashboard:         pm2 monit"
echo "  - Reiniciar:         pm2 restart gestor-tickets"
echo "  - Reload graceful:   pm2 gracefulReload gestor-tickets"
echo ""
