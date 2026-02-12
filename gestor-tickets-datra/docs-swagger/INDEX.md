# 📚 Documentación de API — Índice General

**Gestor de Tickets Datra v2.0.0 | OpenAPI 3.0.0 | Especificación Oficial**

---

## 🎯 Inicio Rápido

### Para Desarrolladores Frontend
→ [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) **Ejemplos prácticos de cómo usar cada endpoint**

### Para Integraciones Externas (LibreNMS)
→ [INTEGRATION_GUIDE.md#flujo-7-librenms-integration](./INTEGRATION_GUIDE.md#flujo-7-librenms-integration) **Cómo enviar alertas al sistema**

### Para Arquitectos / Tech Leads
→ [DOMAIN_RULES.md](./DOMAIN_RULES.md) **Reglas de negocio y garantías del sistema**

### Para Visualizar Interactivamente
→ **http://localhost:3000/api-docs** (Swagger UI)

---

## 📁 Archivos de Documentación

### 1. **openapi-3.0.0.json**
Especificación completa en formato OpenAPI 3.0.0

- ✅ 32 endpoints documentados
- ✅ 8 módulos/tags  
- ✅ Esquemas tipados de entrada/salida
- ✅ Códigos HTTP y respuestas de error
- ✅ Ejemplos de requests/responses
- ✅ Políticas de seguridad (JWT, roles, LibreNMS token)

**Uso:**
```bash
# Cargar en Postman / Insomnia
File → Import → Select openapi-3.0.0.json

# O usar en Swagger UI
SwaggerModule.setup('/api-docs', app, document);
```

---

### 2. **README.md** (esta carpeta)
Referencia técnica de la API

- 📍 Acceso a documentación
- 🔐 Autenticación y autorización  
- 📊 Módulos y endpoints
- 🚦 Estados y transiciones
- 🔍 Filtros y búsqueda
- 📋 Niveles de impacto
- 🔐 Políticas de acceso
- 💬 Códigos de error

---

### 3. **DOMAIN_RULES.md**
Especificación de reglas de negocio

- 🎯 Principios fundamentales
- 👤 Reglas de usuarios
- 🏢 Reglas de clientes
- 📋 Reglas de contratos
- 🎫 **Ciclo de vida de tickets (CRÍTICO)**
- 📊 Auditoría e inmutabilidad
- 🔌 Integración LibreNMS
- 📥 Importación CSV
- 🔐 Autenticación y autorización

**Lectura obligatoria para:**
- ✅ Entender validaciones
- ✅ Implementar transiciones de estado
- ✅ Interpretar errores
- ✅ Diseñar UI con restricciones

---

### 4. **INTEGRATION_GUIDE.md**
Ejemplos prácticos y guía de integración

- ✅ Todos los flujos principales
- ✅ Ejemplos de requests/responses
- ✅ Manejo de errores
- ✅ Mejores prácticas
- ✅ Code snippets listos para usar

**Incluye:**
```
Flujo 1: Autenticación
Flujo 2: Gestión de Usuarios
Flujo 3: Gestión de Clientes
Flujo 4: Contratos de Servicio
Flujo 5: Gestión Completa de Tickets
Flujo 6: Auditoría e Historial
Flujo 7: LibreNMS Integration
Flujo 8: Importación Masiva (CSV)
```

---

## 🌐 Acceso a Swagger UI

### Local (Desarrollo)
```
http://localhost:3000/api-docs
```
Requiere backend ejecutándose en puerto 3000

### Staging (Vercel)
```
https://[app-name].vercel.app/api-docs
```

### On-Premise
```
https://api.datra.local:3000/api-docs
```

---

## 🔑 Puntos Clave

### Autenticación
```
Endpoint público:
POST /auth/login
→ Retorna JWT válido por 24 horas

Todos los demás endpoints requieren:
Authorization: Bearer <jwt-token>
```

### Autorización
```
ADMIN      → Acceso completo
INGENIERO  → Gestión de tickets + análisis
TÉCNICO    → Gestión operativa
```

### Ciclo de Vida del Ticket
```
OPEN ──[resolve]──> RESOLVED ──[close]──> CLOSED
  │
  └──[cancel]─────> CANCELLED
```

### LibreNMS
```
POST /integrations/librenms/alert         (con x-librenms-token)
GET  /integrations/librenms/alerts/active  (con JWT)
POST /integrations/librenms/alert/clear    (con x-librenms-token)
```

---

## 📊 Estadísticas de la API

| Métrica | Cantidad |
|---------|----------|
| **Total Endpoints** | 32 |
| **Módulos** | 8 |
| **Schemas** | 7 principales |
| **Security Schemes** | 2 (JWT + API Key) |
| **Error Responses** | 5 tipos |
| **Tags/Categorías** | 8 |

### Desglose por Módulo

| Módulo | Endpoints | Descripción |
|--------|-----------|-------------|
| Auth | 1 | Autenticación |
| Users | 6 | Gestión de usuarios |
| Clients | 5 | Gestión de clientes |
| Service Contracts | 5 | Contratos y SLA |
| Tickets | 7 | Gestión de incidentes |
| Ticket History | 2 | Auditoría inmutable |
| Admin Import | 1 | Importación CSV |
| LibreNMS | 4 | Integración de monitoreo |

---

## 🔍 Búsqueda Rápida

### Por Rol

**ADMIN**
- Crear usuario: `POST /users`
- Listar usuarios: `GET /users`
- Crear cliente: `POST /clients`
- Importar CSV: `POST /admin/import-clients`

**INGENIERO**
- Ver todos los tickets: `GET /tickets?scope=all`
- Resolver ticket: `POST /tickets/{id}/resolve`
- Ver auditoría: `GET /ticket-history`

**TÉCNICO**
- Crear ticket: `POST /tickets`
- Ver mis tickets: `GET /tickets?scope=mine`
- Actualizar ticket: `PATCH /tickets/{id}`

### Por Caso de Uso

**Manejo de Incidente**
1. `POST /tickets` — Crear
2. `PATCH /tickets/{id}` — Actualizar
3. `POST /tickets/{id}/resolve` — Resolver
4. `POST /tickets/{id}/close` — Cerrar
5. `GET /tickets/{id}/history` — Ver historial

**Integración LibreNMS**
1. `POST /integrations/librenms/alert` — Recibir alerta (LibreNMS)
2. `GET /integrations/librenms/alerts/active` — Mostrar en UI
3. `PATCH /integrations/librenms/alerts/{id}` — Marcar como leída
4. `POST /integrations/librenms/alert/clear` — Notificar cierre (LibreNMS)

**Importación Masiva**
1. Preparar CSV
2. `POST /admin/import-clients` — Subir archivo
3. Verificar respuesta (clientes/contratos creados)

---

## ⚠️ Restricciones Importantes

### No Permitido
```
❌ Reabrir ticket cerrado
❌ Cambiar RFC de ticket después de crear
❌ Eliminar usuario/cliente (solo desactivar)
❌ Modificar historial
❌ Saltar estados (ej: OPEN → CLOSED directamente)
❌ Crear ticket sin cliente válido
```

### Garantías del Sistema
```
✅ Auditoría 100% completa
✅ Sin pérdida de datos
✅ Transacciones atómicas
✅ Estados siempre consistentes
✅ Historial inmutable
```

---

## 🚀 Despliegue y Acceso

### Desarrollo Local
```bash
cd gestor-tickets-datra
npm install
npm run start

# Documentación disponible en:
# http://localhost:3000/api-docs
```

### Staging (Railway + Vercel)
```
Backend:  https://[backend].railway.app
Frontend: https://[app].vercel.app
Docs:     https://[backend].railway.app/api-docs
```

### Producción On-Premise
```
Backend:  https://api.datra.local:3000
Frontend: Electron App
Docs:     https://api.datra.local:3000/api-docs
```

---

## 📞 Capas de Documentación

### Nivel 1: OpenAPI JSON (Técnico)
→ `openapi-3.0.0.json` — Especificación exacta

### Nivel 2: README (Referencia)
→ `README.md` — Guía de módulos y endpoints

### Nivel 3: Reglas de Dominio (Arquitectura)
→ `DOMAIN_RULES.md` — Cómo y por qué funciona

### Nivel 4: Ejemplos (Implementación)
→ `INTEGRATION_GUIDE.md` — Cómo usarlo

### Nivel 5: UI Interactiva
→ `/api-docs` — Swagger UI en vivo

---

## 🆘 Soporte y Contacto

### Documentación Interna
- **Decisiones técnicas:** `../../Docs/DocumentacionPara_v2_0_0_Y_v3_0_0/DecisionesTecnicas.md`
- **Arquitectura backend:** `../../Docs/DocumentacionPara_v2_0_0_Y_v3_0_0/06_ArquitecturaBackendV2-0-0.md`
- **Arquitectura frontend:** `../../Docs/DocumentacionPara_v2_0_0_Y_v3_0_0/07_ArquitecturaFront-V2-0-0.md`

### Contacto Técnico
- **Tech Lead:** Carlos Armenta
- **Email:** tech-support@datra.com
- **Slack:** #gestor-tickets-prod
- **Horario:** Lunes-Viernes, 9:00-16:00 hrs

### Reportar Problemas
1. Describe el comportamiento inesperado
2. Incluye respuesta HTTP exacta
3. Proporciona request que reproduce el problema
4. Envía a canal de soporte

---

## 📈 Roadmap de Documentación

### Completado v2.0.0
- ✅ OpenAPI 3.0.0 especificación
- ✅ Swagger UI integrado
- ✅ Documentación de todas las reglas
- ✅ Guía de integración con ejemplos
- ✅ README técnico completo

### Planeado v2.1
- ⏳ Postman Collection oficial
- ⏳ SDK TypeScript compilado
- ⏳ Mock server para testing
- ⏳ Guía de troubleshooting

### Planeado v3.0
- ⏳ GraphQL endpoint (alternativa)
- ⏳ Webhooks para eventos
- ⏳ WebSocket para tiempo real

---

## 🎓 Cómo Usar esta Documentación

### Primer Acceso
1. Lee [README.md](./README.md) — Panorama general
2. Visita `/api-docs` — Explora Swagger UI
3. Lee [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) — Entiende los flujos

### Desarrollo
1. Consulta [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) para ejemplos
2. Usa `openapi-3.0.0.json` en Postman/Insomnia
3. Refer [DOMAIN_RULES.md](./DOMAIN_RULES.md) para validaciones

### Integración Externa
1. Lee [INTEGRATION_GUIDE.md#flujo-7-librenms-integration](./INTEGRATION_GUIDE.md#flujo-7-librenms-integration)
2. Obtén `x-librenms-token` de configuración
3. Implementa POST `/integrations/librenms/alert`

### Troubleshooting
1. Consulta códigos de error en [README.md#-códigos-de-error](./README.md#-códigos-de-error)
2. Verifica roles en [DOMAIN_RULES.md#-autenticación-y-autorización](./DOMAIN_RULES.md#-autenticación-y-autorización)
3. Revisa ejemplos en [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)

---

## ✅ Checklist de Certificación

- [x] OpenAPI 3.0.0 completo
- [x] 100% endpoints documentados
- [x] Reglas de dominio documentadas
- [x] Ejemplos de integración
- [x] Códigos de error documentados
- [x] Políticas de seguridad documentadas
- [x] Swagger UI funcionando
- [x] Documentación versionada

---

**Documentación Oficial v2.0.0**  
**Última Actualización:** 12 de Febrero de 2026  
**Status:** 🟢 Listo para Producción  
**Mantener Actualizado:** Si, después de cada cambio en API

---

### 📖 Lecturas Recomendadas en Orden

1. Este archivo (INDEX) — Panorama
2. [README.md](./README.md) — Referencia técnica
3. [DOMAIN_RULES.md](./DOMAIN_RULES.md) — Entender reglas
4. [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) — Implementar
5. `openapi-3.0.0.json` + `/api-docs` — Detalles específicos

---

**¿Preguntas? Consulta la [sección de soporte](#-soporte-y-contacto)**
