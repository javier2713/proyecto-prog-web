# 📚 Documentación API — Gestor de Tickets Datra v2.0.0

**Especificación OpenAPI 3.0.0 | Swagger UI Integrada | Contrato Oficial de Integración**

---

## 🎯 Propósito

Esta documentación actúa como **contrato oficial** de integración para:
- ✅ Frontend React (consumidor principal)
- ✅ Integraciones externas (LibreNMS)
- ✅ Clientes API (terceros)
- ✅ Desarrolladores (referencia técnica)

La especificación refleja **100% de los endpoints** y sus **reglas de dominio**.

---

## 📁 Archivos

### `openapi-3.0.0.json`
Especificación completa en formato OpenAPI 3.0.0. Contiene:
- ✅ 28+ endpoints documentados
- ✅ 8 módulos/tags
- ✅ Esquemas de entrada/salida tipados
- ✅ Políticas de seguridad (JWT, roles)
- ✅ Códigos HTTP y errores
- ✅ Ejemplos de request/response

---

## 🌐 Acceso a la Documentación

### Local (Desarrollo)
```
http://localhost:3000/api-docs
```

### Staging (Vercel)
```
https://[app].vercel.app/api-docs
```

### On-Premise
```
https://api.datra.local:3000/api-docs
```

---

## 🔐 Seguridad en la API

### Autenticación
- **Tipo:** JWT (Bearer Token)
- **Header requerido:** `Authorization: Bearer <token>`
- **Obtención:** POST `/auth/login`
- **Vigencia:** 24 horas (configurable)

### Autorización por Roles
```
ADMIN        → Acceso completo al sistema
INGENIERO    → Gestión de tickets, análisis
TÉCNICO      → Gestión operativa diaria
```

### Token LibreNMS
- **Header requerido:** `x-librenms-token`
- **Endpoints:** POST `/integrations/librenms/alert`, POST `/integrations/librenms/alert/clear`
- **No requiere** JWT (públicos con token específico)

---

## 📊 Módulos y Endpoints

### 1. Auth (1 endpoint)
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/auth/login` | Autenticación de usuario |

### 2. Users (6 endpoints)
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/users` | Crear usuario (ADMIN) |
| GET | `/users` | Listar usuarios (ADMIN) |
| GET | `/users/me` | Obtener perfil propio |
| PATCH | `/users/me` | Actualizar perfil propio |
| GET | `/users/{id}` | Obtener usuario por ID |
| PATCH | `/users/{id}` | Actualizar usuario (ADMIN) |

### 3. Clients (5 endpoints)
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/clients` | Crear cliente |
| GET | `/clients` | Listar clientes (con búsqueda) |
| GET | `/clients/{rfc}` | Obtener cliente por RFC |
| PATCH | `/clients/{rfc}` | Actualizar cliente (ADMIN) |

### 4. Service Contracts (6 endpoints)
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/service-contracts` | Crear contrato |
| GET | `/service-contracts` | Listar contratos |
| GET | `/service-contracts/{id}` | Obtener contrato |
| PATCH | `/service-contracts/{id}` | Actualizar contrato (ADMIN) |
| GET | `/service-contracts/client/{clientRfc}` | Contratos de cliente |

### 5. Tickets (7 endpoints)
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/tickets` | Crear ticket |
| GET | `/tickets` | Listar tickets (con filtros) |
| GET | `/tickets/{id}` | Obtener ticket |
| PATCH | `/tickets/{id}` | Actualizar ticket |
| POST | `/tickets/{id}/resolve` | Marcar como RESUELTO |
| POST | `/tickets/{id}/close` | Cerrar ticket |
| POST | `/tickets/{id}/cancel` | Cancelar ticket |

### 6. Ticket History (2 endpoints)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/ticket-history` | Auditoría global |
| GET | `/tickets/{ticketId}/history` | Historial de ticket |

### 7. Admin Import (1 endpoint)
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/admin/import-clients` | Importar CSV (ADMIN) |

### 8. LibreNMS Integration (4 endpoints)
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/integrations/librenms/alert` | Registrar alerta (token) |
| GET | `/integrations/librenms/alerts/active` | Obtener alertas activas |
| PATCH | `/integrations/librenms/alerts/{id}` | Actualizar alerta |
| POST | `/integrations/librenms/alert/clear` | Notificación resuelta (token) |

**Total: 32 Endpoints**

---

## 🚦 Estados y Transiciones

### Ciclo de Vida del Ticket
```
OPEN ──[resolve]──> RESOLVED ──[close]──> CLOSED
  │
  └──────[cancel]─────> CANCELLED
```

### Reglas de Transición
- ✅ OPEN → RESOLVED (requiere actionsTaken)
- ✅ RESOLVED → CLOSED (requiere serviceStatus)
- ✅ OPEN → CANCELLED (solo desde OPEN)
- ❌ No permite reaperturas
- ❌ No permite saltar estados
- ❌ No permite transiciones inválidas

---

## 🔍 Filtros y Búsqueda

### Tickets
```
GET /tickets?scope=mine&status=OPEN&impact=CRITICAL&from=2026-02-01&to=2026-02-28
```

- **scope:** 'mine' (propios) | 'all' (todos)
- **status:** OPEN | RESOLVED | CLOSED | CANCELLED
- **impact:** CRITICAL | HIGH | MEDIUM | LOW | INFO
- **code:** búsqueda por código de ticket
- **rfc:** búsqueda por RFC de cliente
- **from/to:** rango de fechas

### Clientes
```
GET /clients?q=ABC123
```
- **q:** búsqueda por RFC o nombre

---

## 📋 Niveles de Impacto

| Impacto | Descripción | SLA Típico |
|---------|-------------|-----------|
| **CRITICAL** | Servicio completamente caído | 1 hora |
| **HIGH** | Degradación significativa | 4 horas |
| **MEDIUM** | Impacto parcial | 8 horas |
| **LOW** | Inconveniente menor | 24 horas |
| **INFO** | Informativo/Mantenimiento | - |

---

## 📦 Contratos de Servicio

### Niveles Disponibles
- **GOLD:** Soporte prioritario (1-2 horas SLA)
- **SILVER:** Soporte estándar (4-8 horas SLA)
- **BRONZE:** Soporte básico (24+ horas SLA)

Cada contrato tiene:
- `priorityLevel` (1-5)
- `slaHours` (horas para resolución)

---

## 🔐 Políticas de Acceso

### Auth + Roles Guard
Todas las rutas (excepto `/auth/login`) requieren:
1. JWT válido en header `Authorization: Bearer <token>`
2. Validación del rol contra permisos del endpoint

### Por Endpoint
- **Públicos sin autenticación:** POST `/auth/login`
- **Públicos con token LibreNMS:** POST `/integrations/librenms/alert`, POST `/integrations/librenms/alert/clear`
- **ADMIN:** /users (CRUD), /admin/import-clients
- **ADMIN + INGENIERO:** /clients, /service-contracts
- **TODOS:** /tickets (lectura con restricciones según cliente)

---

## 📝 Auditoría y Trazabilidad

### Cada evento registra:
- `id` — Identificador único del evento
- `ticketId` — Ticket afectado
- `eventType` — Tipo de evento
- `fromStatus` — Estado anterior
- `toStatus` — Estado nuevo
- `performedById` — Usuario que realizó la acción
- `metadata` — Datos contextuales (versionados)
- `createdAt` — Timestamp del evento

### Propiedades de la Auditoría:
- ✅ **Inmutable** — No se puede modificar
- ✅ **Append-only** — Solo se pueden agregar eventos
- ✅ **Trazable** — Cada cambio está registrado
- ✅ **Historificable** — Permite reconstruir estados

---

## 💬 Códigos de Error

### HTTP Status
- **200** — OK (GET, PATCH exitosos)
- **201** — Created (POST exitosos)
- **202** — Accepted (async, LibreNMS)
- **204** — No Content (DELETE, PATCH simple)
- **400** — Bad Request (validación fallida)
- **401** — Unauthorized (sin JWT)
- **403** — Forbidden (sin permisos)
- **404** — Not Found (recurso no existe)
- **500** — Server Error

### Estructura de Error
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "No tienes permiso para esta acción"
  }
}
```

---

## 🔗 Integración con Frontend

### Base URL
```typescript
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';
```

### Interceptadores
- ✅ Auto-refresh de JWT cuando expira
- ✅ Manejo centralizado de 401
- ✅ Validación de respuestas

### Cliente Axios
```typescript
import { http } from './api/http';

// GET
const users = await http.get('/users');

// POST
const newTicket = await http.post('/tickets', data);

// PATCH
const updated = await http.patch(`/tickets/${id}`, data);
```

---

## 🔌 Integración con LibreNMS

### Endpoints para LibreNMS

#### 1. Registrar Alerta (FIRING)
```bash
POST /integrations/librenms/alert
X-LibreNMS-Token: <tu-token>
Content-Type: application/json

{
  "alert_id": "123",
  "alert_name": "CPU High",
  "severity": "critical",
  "hostname": "router-01",
  "ip": "192.168.1.1",
  "message": "CPU usage > 90%",
  "state": "firing",
  "timestamp": "2026-02-12T10:30:00Z"
}
```

#### 2. Notificar Cierre (RECOVERED)
```bash
POST /integrations/librenms/alert/clear
X-LibreNMS-Token: <tu-token>
Content-Type: application/json

{
  "alert_id": "123",
  "alert_name": "CPU High",
  "state": "recovered",
  "cleared_at": "2026-02-12T11:00:00Z"
}
```

---

## 📥 Importación CSV

### Estructura del Archivo
```csv
clientRfc,clientNumber,companyName,businessName,location,contractName,priorityLevel,slaHours
ABC123456XYZ,CLIENT-001,Empresa ABC,Razón Social ABC,Mexico City,GOLD,1,4
DEF456789ABC,CLIENT-002,Empresa DEF,Razón Social DEF,Monterrey,SILVER,2,8
```

### Procesamiento
- ✅ Valida estructura CSV
- ✅ Maneja errores parciales (continúa con filas válidas)
- ✅ Responde con estadísticas de importación

---

## 🚀 Ejemplos de Uso

### Autenticación
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@datra.com","password":"password123"}'
```

### Crear Ticket
```bash
curl -X POST http://localhost:3000/tickets \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "clientRfc":"ABC123456XYZ",
    "serviceContractId":1,
    "impactLevel":"HIGH",
    "problemDescription":"Servicio caído"
  }'
```

### Listar Tickets Propios
```bash
curl -X GET "http://localhost:3000/tickets?scope=mine&status=OPEN" \
  -H "Authorization: Bearer <token>"
```

---

## 🔄 Flujo Completo de Ticket

1. **Creación** — POST `/tickets` → OPEN
2. **Actualización** — PATCH `/tickets/{id}` → mantenner estado OPEN
3. **Resolución** — POST `/tickets/{id}/resolve` → RESOLVED
4. **Cierre** — POST `/tickets/{id}/close` → CLOSED
5. **Auditoría** — GET `/tickets/{id}/history` → eventos inmutables

---

## 📞 Soporte

### Documentación Adicional
- [Backend README](../README.md) — Descripción general
- [Especificación OpenAPI](./openapi-3.0.0.json) — Definición completa
- [Decisiones Técnicas](../../Docs/DocumentacionPara_v2_0_0_Y_v3_0_0/DecisionesTecnicas.md)

### Contacto
- **Tech Lead:** Carlos Armenta
- **Email:** tech-support@datra.com
- **Horario:** Lunes-Viernes, 9:00-16:00 hrs

---

## 📈 Versiones

| Versión | Fecha | Cambios |
|---------|-------|---------|
| 2.0.0 | 12-Feb-2026 | Release oficial |
| 2.0.1 | - | En desarrollo |

---

## ✅ Checklist de Integración

- [ ] JWT token obtenido correctamente
- [ ] Headers CORS permitidos
- [ ] Request body valida contra esquema
- [ ] Manejo de errores implementado
- [ ] Reintentos para 5xx configurados
- [ ] Auth guard en rutas privadas
- [ ] Auditoría de cambios revisada

---

**Última Actualización:** 12 de Febrero de 2026  
**Versión Documento:** 1.0  
**Estado:** 🟢 Producción Estable
