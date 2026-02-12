# 🧠 Reglas de Dominio — Gestor de Tickets Datra

**Contrato de Consistencia y Validación en API v2.0.0**

Esta especificación documenta las **reglas de negocio inmutables** que el backend garantiza en cada endpoint.

---

## 🎯 Principios Fundamentales

### 1. **Backend = Autoridad del Dominio**
- Backend define y valida **todas** las reglas de negocio
- Frontend **nunca decide** la validez de una transición
- Todas las reglas están **centralizadas** en servicios

### 2. **Base de Datos = Fuente de Verdad**
- Estado real de tickets, usuarios, clientes vive en BD
- Auditoría completa de cambios
- Datos nunca se eliminan físicamente

### 3. **Transacciones Seguras**
- Cambios son atómicos
- Auditoría se registra automáticamente
- Sin corrupción de datos por diseño

---

## 👤 MÓDULO: USUARIOS

### Creación de Usuario
**Endpoint:** `POST /users` (Solo ADMIN)

**Validaciones:**
```
✅ Email único en el sistema
✅ Contraseña ≥ 6 caracteres
✅ Nombre no vacío
✅ Rol debe estar en [ADMIN, INGENIERO, TECNICO]
✅ Usuario inicia como "activo"
```

**Garantías:**
- ✅ Usuario creado nunca se elimina (soft-delete)
- ✅ Contraseña hasheada con bcryptjs
- ✅ Token JWT generado automáticamente

### Actualización de Usuario
**Endpoint:** `PATCH /users/{id}` (Solo ADMIN)

**Reglas:**
```
✅ ADMIN puede cambiar: nombre, email, rol, estado activo
✅ Cambio de rol requiere validación de permisos
✅ Desactivación mantiene datos históricos
```

### Perfil Propio
**Endpoint:** `PATCH /users/me`

**Reglas:**
```
✅ Usuario solo puede cambiar su nombre y contraseña
✅ No puede cambiar su rol
✅ No puede desactivarse a sí mismo
✅ Cambios son auditados
```

---

## 🏢 MÓDULO: CLIENTES

### Creación de Cliente
**Endpoint:** `POST /clients`

**Validaciones:**
```
✅ RFC único y válido (12-13 caracteres)
✅ clientNumber único
✅ companyName, businessName, location opcionales
✅ Cliente inicia como "activo"
```

**Garantías:**
- ✅ Cliente nunca se elimina
- ✅ Puede desactivarse sin perder historial
- ✅ Pueden existir múltiples contratos por cliente

### Búsqueda de Cliente
**Endpoint:** `GET /clients?q=...`

**Reglas:**
```
✅ Búsqueda por RFC (exacta o parcial)
✅ Búsqueda por nombre de empresa
✅ Solo retorna clientes activos por defecto
✅ ADMIN puede ver inactivos
```

---

## 📋 MÓDULO: CONTRATOS DE SERVICIO

### Creación de Contrato
**Endpoint:** `POST /service-contracts`

**Validaciones:**
```
✅ clientRfc debe existir en BD
✅ name debe estar en [GOLD, SILVER, BRONZE]
✅ priorityLevel: 1-5 (1=máxima prioridad)
✅ slaHours > 0
```

**Garantías:**
- ✅ Un cliente puede tener múltiples contratos
- ✅ Cada contrato es independiente
- ✅ Cambios afectan cálculo de SLA futuro

### SLA y Prioridades
**Estructura:**
```json
{
  "name": "GOLD",
  "priorityLevel": 1,
  "slaHours": 4
}
```

**Implicaciones:**
- 🎯 SLA = horas máximas para resolución
- 🎯 priorityLevel = orden de atención (1 > 5)
- 🎯 Se suman con impactLevel del ticket

---

## 🎫 MÓDULO: TICKETS (Núcleo de Dominio)

### Creación de Ticket
**Endpoint:** `POST /tickets`

**Validaciones Críticas:**
```
✅ clientRfc debe existir y estar activo
✅ serviceContractId debe pertenecer al cliente
✅ impactLevel ∈ [CRITICAL, HIGH, MEDIUM, LOW, INFO]
✅ problemDescription no vacío
✅ impactLevel no puede ser NULL
```

**Generación Automática:**
```
✅ ID único (PK)
✅ code = "TKT-YYYYMMDD-XXXX" (único por día)
✅ status inicial = OPEN
✅ createdAt = UNIX timestamp actual
✅ createdById = usuario autenticado
```

**Auditoría Inmediata:**
```
✅ TicketHistory.TICKET_CREATED
✅ Metadata con datos iniciales
✅ performedById = usuario
```

### Actualización de Ticket
**Endpoint:** `PATCH /tickets/{id}` (mientras está OPEN)

**Campos Modificables:**
```
✅ problemDescription
✅ contactInfo
✅ eventLocation
✅ estimatedStart
✅ initialFindings
✅ probableRootCause
✅ actionsTaken (si está RESOLVED)
✅ additionalNotes
✅ correctiveAction
```

**Restricciones:**
```
❌ No puede cambiar status directamente (solo transiciones)
❌ No puede cambiar clientRfc o serviceContractId
❌ Solo si es OPEN
```

**Auditoría:**
```
✅ TicketHistory.TICKET_UPDATED
✅ Cambios documentados en metadata
```

### Transición: OPEN → RESOLVED
**Endpoint:** `POST /tickets/{id}/resolve`

**Precondiciones:**
```
✅ Ticket DEBE estar en estado OPEN
✅ actionsTaken es REQUERIDO (no vacío)
✅ Usuario debe tener permiso (cualquier role autenticado)
```

**Cambios:**
```
✅ status = RESOLVED
✅ resolvedAt = timestamp actual
✅ resolvedById = usuario
```

**Auditoría:**
```
✅ TicketHistory.TICKET_RESOLVED
✅ fromStatus = OPEN, toStatus = RESOLVED
✅ Metadata contiene actionsTaken
```

**Garantías:**
```
✅ Transición es atómica
✅ No hay estado intermedio
✅ Historia inmutable
```

### Transición: RESOLVED → CLOSED
**Endpoint:** `POST /tickets/{id}/close`

**Precondiciones:**
```
✅ Ticket DEBE estar en estado RESOLVED
✅ serviceStatus es REQUERIDO (motivo del cierre)
```

**Cambios:**
```
✅ status = CLOSED
✅ closedAt = timestamp actual
✅ closedById = usuario
```

**Auditoría:**
```
✅ TicketHistory.TICKET_CLOSED
✅ Metadata contiene serviceStatus
```

**Post-Cierre:**
```
❌ No se puede reabrir
❌ No se pueden hacer cambios
✅ Sigue siendo consultable
```

### Transición: OPEN → CANCELLED
**Endpoint:** `POST /tickets/{id}/cancel`

**Precondiciones:**
```
✅ Ticket DEBE estar en estado OPEN
✅ Solo desde OPEN (no desde RESOLVED)
✅ reason es REQUERIDO
```

**Cambios:**
```
✅ status = CANCELLED
✅ cancelledAt = timestamp actual
✅ cancelledById = usuario
```

**Auditoría:**
```
✅ TicketHistory.TICKET_CANCELLED
✅ Metadata contiene reason
```

### Diagrama de Estados
```
         [OPEN]
        ↙      ↘
   [RESOLVE]  [CANCEL]
      ↓         ↓
  [RESOLVED] [CANCELLED]
      ↓         
   [CLOSE]
      ↓
   [CLOSED]

❌ Restricciones:
- No reaperturas desde RESOLVED, CLOSED, CANCELLED
- No CANCEL desde RESOLVED o CLOSED
- No CLOSE desde OPEN
```

### Campos Derivados (calculados)
```
✅ slaViolation = (now - createdAt) > contractSLA
✅ responseTime = resolvedAt - createdAt
✅ resolutionTime = closedAt - createdAt
✅ daysOpen = DATEDIFF(now, createdAt)
```

---

## 📊 MÓDULO: AUDITORÍA (TicketHistory)

### Principio de Inmutabilidad
```
✅ Historial es APPEND-ONLY
✅ No se puede modificar eventos pasados
✅ No se pueden eliminar registros
✅ Timestamp nunca cambia
```

### Eventos Registrados
```
TICKET_CREATED    → Creación inicial
TICKET_UPDATED    → Cambios de datos
TICKET_RESOLVED   → Transición a RESOLVED
TICKET_CLOSED     → Transición a CLOSED
TICKET_CANCELLED  → Transición a CANCELLED
```

### Metadata Versionada
```json
{
  "version": "v2",
  "eventType": "TICKET_UPDATED",
  "fromStatus": "OPEN",
  "toStatus": null,
  "changes": {
    "actionsTaken": "...",
    "additionalNotes": "..."
  },
  "performedById": 5,
  "timestamp": "2026-02-12T10:30:00Z"
}
```

**Ventajas:**
- ✅ Auditoría completa y recuperable
- ✅ Análisis post-mortem posible
- ✅ Métricas sin reescritura de datos
- ✅ Cumplimiento normativo

---

## 🔌 MÓDULO: LIBRENMS INTEGRATION

### Flujo de Alerta
```
LibreNMS              Backend              UI
    │                   │                  │
    ├─►POST /alert─────►│                  │
    │  (FIRING)          │ Registra alerta  │
    │                   │ en BD             │
    │                   │                  │
    │                   │◄─GET /alerts──────┤
    │                   │ Polling cada 60s  │
    │                   │                  │
    ├─►POST /alert/clear│                  │
    │  (RECOVERED)      │ Marca resuelta    │
    │                   │
```

### Creación de Alerta
**Endpoint:** `POST /integrations/librenms/alert`

**Validaciones:**
```
✅ Header x-librenms-token debe coincidir
✅ alert_id único
✅ severity ∈ [critical, high, medium, low, info]
✅ hostname y ip requeridos
✅ message no vacío
✅ timestamp válido ISO-8601
```

**Almacenamiento:**
```
✅ Crea LibreNmsAlert en BD
✅ Estado inicial: read=false, resolved=false
✅ firedAt = timestamp
```

**Garantías:**
```
✅ No crea tickets automáticamente
✅ Solo notifica al usuario
✅ Usuario decide crear ticket manualmente
```

### Cierre de Alerta
**Endpoint:** `POST /integrations/librenms/alert/clear`

**Reglas:**
```
✅ Requiere alert_id válida
✅ State DEBE ser "recovered"
✅ cleared_at es timestamp
```

**Acciones:**
```
✅ Marca alerta como resolved=true
✅ Si existe ticket asociado, NO afecta estado
✅ Auditoría del cierre
```

### Gestión desde UI
**Endpoint:** `PATCH /integrations/librenms/alerts/{id}`

**Permitido:**
```
✅ Marcar como read (leída)
✅ Marcar como resolved (usuario la resolvió)
```

**Restricciones:**
```
❌ No afecta ticket asociado
❌ No invalida la alerta en LibreNMS
```

---

## 📥 MÓDULO: IMPORTACIÓN CSV

### Estructura CSV Esperada
```csv
clientRfc,clientNumber,companyName,businessName,location,contractName,priorityLevel,slaHours
ABC123456XYZ,CLIENT-001,Empresa ABC,Razón Social,Mexico,GOLD,1,4
DEF456789ABC,CLIENT-002,Empresa DEF,Razón Social,Monterrey,SILVER,2,8
```

### Validaciones por Fila
```
✅ clientRfc: válido, 12-13 caracteres
✅ clientNumber: no vacío, único
✅ companyName: opcional
✅ contractName: GOLD | SILVER | BRONZE
✅ priorityLevel: 1-5
✅ slaHours: > 0
```

### Procesamiento
```
✅ Valida cada fila
✅ Si válida, procesa
✅ Si inválida, omite con notificación
✅ Continúa con siguientes filas
❌ NO hace rollback por errores parciales
```

**Regla de Éxito:**
```
Si ≥1 fila válida → Importación exitosa
Si 0 filas válidas → Error 400
```

### Resultados
```json
{
  "clientsUpserted": 2,
  "serviceContractsUpserted": 3,
  "errors": [
    {
      "row": 3,
      "reason": "clientRfc inválida"
    }
  ]
}
```

---

## 🔐 AUTENTICACIÓN Y AUTORIZACIÓN

### JWT Payload
```json
{
  "sub": 5,
  "email": "admin@datra.com",
  "role": "ADMIN",
  "iat": 1707741000,
  "exp": 1707827400
}
```

### Validación en Cada Request
```
1. Extrae token del header Authorization: Bearer <token>
2. Verifica firma con JWT_SECRET
3. Verifica no expirado (exp > now)
4. Obtiene usuario de BD para confirmar activo
5. Valida rol contra Roles guard del endpoint
6. Si todo OK → req.user disponible
```

### Manejo de Expiración
```
✅ Frontend detecta 401
✅ Solicita refresh automático
✅ Reintentar request original
✅ Si falla, redirige a login
```

---

## ⚠️ COMPORTAMIENTOS NO PERMITIDOS

### Operaciones Prohibidas
```
❌ Eliminación física de usuarios
❌ Eliminación de clientes
❌ Deletar tickets
❌ Modificar histórico
❌ Reabrir tickets cerrados
❌ Cambiar RFC de ticket
❌ Cambiar cliente después de crear
❌ Bypass de validación de estado
❌ Editar sin auditoría
```

### Garantías del Sistema
```
✅ Nunca hay corrupción de datos
✅ Siempre hay trazabilidad
✅ Estados siempre consistentes
✅ Auditoría completa y recuperable
✅ Sin condiciones de carrera en transacciones
```

---

## 📊 EJEMPLO COMPLETO: Flujo de Ticket

### 1. Creación
```json
POST /tickets
{
  "clientRfc": "ABC123456XYZ",
  "serviceContractId": 1,
  "impactLevel": "HIGH",
  "problemDescription": "Servicio degradado"
}

Response:
{
  "id": 42,
  "code": "TKT-20260212-0042",
  "status": "OPEN",
  "impactLevel": "HIGH",
  "createdAt": "2026-02-12T10:00:00Z"
}

Auditoría:
TicketHistory {
  eventType: "TICKET_CREATED",
  fromStatus: null,
  toStatus: "OPEN",
  metadata: { /*datos iniciales*/ }
}
```

### 2. Actualización
```json
PATCH /tickets/42
{
  "actionsTaken": "Reiniciado servicio"
}

Auditoría:
TicketHistory {
  eventType: "TICKET_UPDATED",
  fromStatus: "OPEN",
  toStatus: "OPEN",
  metadata: { actionsTaken: "..." }
}
```

### 3. Resolución
```json
POST /tickets/42/resolve
{
  "actionsTaken": "Servicio restaurado"
}

State Change: OPEN → RESOLVED

Auditoría:
TicketHistory {
  eventType: "TICKET_RESOLVED",
  fromStatus: "OPEN",
  toStatus: "RESOLVED",
  metadata: { actionsTaken: "..." }
}
```

### 4. Cierre
```json
POST /tickets/42/close
{
  "serviceStatus": "Operación normal"
}

State Change: RESOLVED → CLOSED

Auditoría:
TicketHistory {
  eventType: "TICKET_CLOSED",
  fromStatus: "RESOLVED",
  toStatus: "CLOSED",
  metadata: { serviceStatus: "..." }
}
```

### 5. Historial Completo
```json
GET /tickets/42/history

[
  { eventType: "TICKET_CREATED", ... },
  { eventType: "TICKET_UPDATED", ... },
  { eventType: "TICKET_RESOLVED", ... },
  { eventType: "TICKET_CLOSED", ... }
]
```

---

## 🎯 Resumen de Garantías

| Aspecto | Garantía |
|---------|----------|
| **Validación** | Backend hace todas las validaciones |
| **Autorización** | Roles guardados a nivel deployment |
| **Auditoría** | 100% de cambios registrados |
| **Consistencia** | Transacciones atómicas |
| **Disponibilidad** | States nunca contradictorios |
| **Recuperabilidad** | Histórico completo recuperable |
| **Seguridad** | Sem logical exploits en dominiales |
| **Performance** | Consultas optimizadas, índices en BD |

---

**Versión:** 2.0.0  
**Última Actualización:** 12 de Febrero de 2026  
**Estado:** 🟢 Certificado para Producción
