
---

# 📡 Módulo LibreNMS

**Gestor de Tickets Datra — Backend**

---

## 1️⃣ Descripción general

El **módulo LibreNMS** integra alertas provenientes del sistema de monitoreo **LibreNMS** al backend del Gestor de Tickets Datra.

Su objetivo es:

* Persistir alertas técnicas
* Exponerlas a la UI (campana / dashboard)
* Permitir gestión manual por parte del usuario
* Mantener auditoría completa del evento
* **NO crear ni cerrar tickets automáticamente**

Este módulo **NO pertenece al dominio de tickets**, sino al dominio de **integraciones externas**.

---

## 2️⃣ Principios de diseño

✔ Desacoplado del sistema de tickets
✔ Idempotente
✔ Seguro por token dedicado
✔ Auditabilidad completa
✔ Control manual por UI
✔ Sin lógica de negocio en controllers

---

## 3️⃣ Arquitectura del módulo

```
src/libre-nms
├── constants
│   └── librenms.constants.ts
├── dto
│   ├── librenms-create-ticket.dto.ts
│   ├── librenms-alert-clear.dto.ts
│   └── librenms-alert-update.dto.ts
├── guards
│   └── librenms.guard.ts
├── libre-nms.controller.ts
├── libre-nms.service.ts
└── libre-nms.module.ts
```

---

## 4️⃣ Constantes del módulo

### `librenms.constants.ts`

```ts
export const LIBRENMS_SOURCE = 'LIBRENMS';

export const LIBRENMS_ALERT_STATES = {
  FIRING: 'firing',
  RECOVERED: 'recovered',
} as const;

export const LIBRENMS_SEVERITY_MAP = {
  critical: 'CRITICAL',
  high: 'HIGH',
  medium: 'MEDIUM',
  low: 'LOW',
  info: 'INFO',
} as const;
```

### Propósito

* Normalizar estados de LibreNMS
* Preparar futuras conversiones de severidad
* Evitar strings mágicos en servicios

---

## 5️⃣ Seguridad

### 🔐 Autenticación

LibreNMS se autentica mediante **token dedicado**, independiente del JWT humano.

**Header requerido:**

```
x-librenms-token: <LIBRENMS_TOKEN>
```

**Variable de entorno:**

```env
LIBRENMS_TOKEN=token-secreto-librenms
```

### Guard

```ts
@Public()
@UseGuards(LibreNmsGuard)
```

✔ Aislado del sistema de roles
✔ No expone endpoints a usuarios sin token
✔ Rechaza cualquier token inválido

---

## 6️⃣ Contratos de entrada (DTOs)

---

### 6.1 `LibreNmsCreateTicketDto`

**Uso:**
LibreNMS notifica una **alerta activa** (`firing`)

**Endpoint:**
`POST /integrations/librenms/alert`

#### Campos principales

* `alert_id` → ID externo LibreNMS
* `alert_name` → Nombre de la alerta
* `alert_severity` → Severidad original
* `alert_state` → firing / recovered
* `device` → Host, IP, ubicación
* `service` → Contexto contractual
* `timestamps.detected_at` → ISO8601
* `raw_payload` → Payload completo (auditoría)

✔ Validación estricta
✔ Sub-objetos controlados
✔ Payload crudo persistido

---

### 6.2 `LibreNmsAlertClearDto`

**Uso:**
LibreNMS notifica que una alerta dejó de estar activa

**Endpoint:**
`POST /integrations/librenms/alert/clear`

#### Comportamiento

* Marca la alerta como `resolved`
* **NO cierra tickets**
* **NO cambia estados de tickets**
* Auditoría pura

---

### 6.3 `LibreNmsAlertUpdateDto`

**Uso:**
Gestión manual desde la UI

**Endpoint:**
`PATCH /integrations/librenms/alerts/:id`

#### Campos permitidos

```ts
read?: boolean;
resolved?: boolean;
```

✔ Control explícito
✔ No permite mutar datos críticos
✔ Pensado para campana / dashboard

---

## 7️⃣ Endpoints expuestos

### 📥 Registrar alerta activa

```
POST /integrations/librenms/alert
```

✔ Solo estado `firing`
✔ Idempotente (`upsert`)
✔ No crea tickets

---

### 📤 Obtener alertas activas (UI)

```
GET /integrations/librenms/alerts/active
```

✔ Solo alertas no resueltas
✔ Ordenadas por `detectedAt DESC`
✔ Optimizado para polling

---

### ✏ Actualizar alerta (UI)

```
PATCH /integrations/librenms/alerts/:id
```

✔ Marcar como leída
✔ Marcar como resuelta
✔ Validación de ID numérico

---

### 🧹 Limpiar alerta (LibreNMS)

```
POST /integrations/librenms/alert/clear
```

✔ Marca como resuelta
✔ Auditoría completa
✔ No impacta tickets

---

## 8️⃣ Servicio (`LibreNmsService`)

### Responsabilidades

* Normalizar estado
* Persistir alertas
* Exponer alertas activas
* Permitir gestión UI
* Manejar limpieza de alertas

### Decisiones clave

* `alertId` → identificador externo LibreNMS
* `id` → identificador interno UI
* `upsert` → evita duplicados
* `rawPayload` → auditoría forense

---

## 9️⃣ Persistencia

### Entidad: `LibreNmsAlert`

Campos relevantes:

| Campo        | Descripción        |
| ------------ | ------------------ |
| `id`         | ID interno (UI)    |
| `alertId`    | ID LibreNMS        |
| `state`      | firing / recovered |
| `read`       | Leído por usuario  |
| `resolved`   | Resuelto           |
| `rawPayload` | Auditoría completa |
| `detectedAt` | Momento detección  |

✔ Índices por estado
✔ Escalable
✔ Production-ready

---

## 🔚 Estado del módulo

### ✅ ESTADO: **CERRADO**

✔ Backend completo
✔ Frontend integrado
✔ Seguridad validada
✔ Sin deuda técnica
✔ Sin dependencias ocultas

---

## 🧠 Nota arquitectónica final

Este módulo **no crea tickets por diseño**.

La correlación entre alertas LibreNMS y tickets:

* Es **manual**
* Es **explícita**
* Es **decisión humana**

Esto evita:

* Tickets fantasma
* Duplicados
* Ruido operativo

---
