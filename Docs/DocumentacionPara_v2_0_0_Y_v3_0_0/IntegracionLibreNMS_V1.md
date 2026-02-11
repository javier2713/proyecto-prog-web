
---


# Módulo LibreNMS — Integración de Alertas

## Descripción general

El módulo **LibreNMS** permite integrar alertas provenientes de LibreNMS al sistema **Gestor de Tickets DATRA**, con el objetivo de:

- Mostrar alertas activas en tiempo real dentro del frontend
- Permitir gestión manual por parte de los usuarios
- Mantener independencia total del flujo de tickets
- Garantizar trazabilidad y auditoría

⚠️ **Este módulo NO crea tickets automáticamente**  
La creación de tickets es un flujo separado y ya cerrado.

---

## Objetivos funcionales

✔ Recepción segura de alertas desde LibreNMS  
✔ Persistencia idempotente  
✔ Visualización no invasiva (campana de alertas)  
✔ Gestión colaborativa (marcar como visto)  
✔ Resolución manual controlada  
✔ Auditoría completa (payload crudo)  

---

## Arquitectura del módulo

```

LibreNMS
│
│  (HTTP POST + token)
▼
LibreNmsController
│
▼
LibreNmsService
│
▼
Prisma → libreNmsAlert
│
▼
Frontend (Campana + Modal)

```

---

## Seguridad

### Autenticación LibreNMS

Las rutas de integración están protegidas mediante un **token estático** enviado en el header:

```

x-librenms-token: <TOKEN>

```

Validado por:

```

LibreNmsGuard

```

> Estas rutas son `@Public()` respecto a JWT, pero **NO públicas** en términos reales.

---

## Backend — Endpoints

### 1️⃣ Registrar alerta activa (FIRING)

```

POST /integrations/librenms/alert

```

- Usado exclusivamente por LibreNMS
- Solo persiste alertas con estado `firing`
- Operación idempotente (upsert)

**Resultado:**  
La alerta queda activa y visible en el frontend.

---

### 2️⃣ Limpiar alerta (RECOVERED / CLEARED)

```

POST /integrations/librenms/alert/clear

```

- Marca la alerta como resuelta automáticamente
- Uso exclusivo de LibreNMS
- Solo auditoría, NO impacta tickets

---

### 3️⃣ Obtener alertas activas (UI)

```

GET /integrations/librenms/alerts/active

```

- Devuelve solo alertas `resolved = false`
- Ordenadas por fecha descendente
- Usado por la campana de notificaciones

---

### 4️⃣ Actualizar alerta (UI)

```

PATCH /integrations/librenms/alerts/:id

```

Permite:

- `read: true` → marcar como vista
- `resolved: true` → resolver manualmente

---

## Modelo de datos (resumen)

Tabla: `libreNmsAlert`

Campos clave:

- `id` (PK, number)
- `alertId` (string, id LibreNMS)
- `alertName`
- `severity`
- `state`
- `deviceHost`
- `deviceIp`
- `detectedAt`
- `read` (boolean)
- `resolved` (boolean)
- `rawPayload` (JSON)

---

## Frontend — Comportamiento UI

### Campana de alertas

- Muestra el **contador total de alertas activas**
- Muestra un **preview de la alerta más reciente**
- Al hacer click:
  - Se despliega un dropdown con todas las alertas activas
  - No cubre la pantalla completa

---

### Lista de alertas

- Todas las alertas activas
- Alertas marcadas como vistas:
  - Se muestran con menor opacidad
- No se duplican alertas (idempotencia backend)

---

### Modal de detalle de alerta

Al hacer click sobre una alerta:

- Se abre un **modal overlay**
- NO cambia de ruta
- Acciones disponibles:
  - **Marcar como visto**
    - Solo marca `read: true`
    - No cierra el modal
  - **Resolver alerta**
    - Marca `resolved: true`
    - La alerta desaparece del UI
- El modal solo se cierra con la ❌ superior

---

## Flujo funcional completo

```

LibreNMS detecta problema
↓
POST /alert (firing)
↓
Alerta visible en campana
↓
Usuario abre alerta
↓
PATCH read: true
↓
Otros usuarios ven que ya fue atendida
↓
Usuario resuelve alerta
↓
PATCH resolved: true
↓
Alerta desaparece

```

---

## Decisiones de diseño clave

- ❌ No auto-crear tickets
- ❌ No navegación forzada
- ❌ No resolver alertas automáticamente
- ✔ Gestión humana explícita
- ✔ UI no intrusiva
- ✔ Multiusuario friendly
- ✔ Preparado para SSE / WebSockets futuros

---

## Estado del módulo

🟢 **MÓDULO CERRADO**

- Backend completo
- Frontend alineado
- Integración validada
- Sin deuda técnica conocida
- Listo para producción

---

## Posibles extensiones futuras (fuera de alcance)

- Historial completo de alertas
- Correlación alerta → ticket
- Métricas de SLA
- WebSockets / SSE
- Filtros avanzados por severidad

---

**Última actualización:** Integración LibreNMS cerrada  
**Estado:** Producción ready  

---
