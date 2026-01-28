

---

# 📘 Documentación Técnica

## Módulo de Tickets & Dashboard — v2.0.0

**Fecha:** 21 de enero
**Estado:** Funcional / Estable / Alineado a dominio

---

## 🎯 Objetivo del día

Consolidar el **módulo completo de Tickets** y corregir el **alcance funcional del Dashboard**, asegurando:

* Separación clara de responsabilidades
* Filtros coherentes entre frontend y backend
* Decisiones de dominio centralizadas en backend
* Consistencia entre vistas operativas y vistas globales

---

## 🧩 Arquitectura Funcional del Módulo

### 📌 Vistas principales

| Vista                | Rol         | Scope        | Propósito                 |
| -------------------- | ----------- | ------------ | ------------------------- |
| **TicketList**       | Operativa   | `mine / all` | Gestión diaria de tickets |
| **Dashboard**        | Estratégica | `all`        | Visión global del sistema |
| **TicketView**       | Consulta    | ticket único | Detalle completo          |
| **TicketEditStatus** | Dominio     | ticket único | Transiciones de estado    |

---

## 🔄 Decisiones de Dominio (CRÍTICAS)

### 1️⃣ El Dashboard es GLOBAL por definición

**Decisión:**
El Dashboard **NO representa los tickets del usuario logueado**, sino el **estado general del sistema**.

**Implementación:**

```ts
getTickets({
  scope: 'all',
  ...
})
```

**Justificación:**

* Dashboard = visión ejecutiva
* TicketList = operación personal
* Evita duplicación de vistas
* Escala correctamente con analíticas

---

### 2️⃣ TicketList es la vista operativa del usuario

**Responsabilidad exclusiva:**

* Tickets creados por el usuario (`scope: 'mine'`)
* O todos (`scope: 'all'`) si el rol lo permite

**Filtros soportados:**

* Código de ticket
* RFC de cliente
* Estado
* Impacto

---

## 🔍 Filtros de Búsqueda (Frontend ↔ Backend)

### 📌 RFC de Cliente

**Decisión:**
El RFC se filtra **por campo dedicado**, no por búsqueda genérica.

#### Frontend

```ts
getTickets({
  rfc: searchRfc || undefined
})
```

#### Backend (Prisma)

```ts
where.clientRfc = {
  contains: filters.rfc,
  mode: 'insensitive'
};
```

✔️ Consistente
✔️ Performante
✔️ Semánticamente correcto

---

### 📌 Código de Ticket

```ts
where.code = {
  contains: filters.code,
  mode: 'insensitive'
};
```

Permite búsqueda parcial (`TT-00012`).

---

## 🔁 Transiciones de Estado del Ticket

### Flujo válido

```
OPEN → RESOLVED → CLOSED
  ↘
   → CANCELLED
```

### Reglas estrictas (backend)

| Acción   | Estado requerido | Rol                         |
| -------- | ---------------- | --------------------------- |
| Resolver | OPEN             | ADMIN / TECNICO / INGENIERO |
| Cerrar   | RESOLVED         | ADMIN / INGENIERO           |
| Cancelar | OPEN / RESOLVED  | ADMIN                       |

---

## 🔒 Decisión clave: `serviceStatus`

### ❌ Antes

* Campo enviado desde frontend
* Riesgo de inconsistencias
* Violaba reglas de dominio

### ✅ Ahora (definitivo)

**Decisión automática en backend**, basada en el contrato:

```ts
const serviceStatus = ticket.serviceContract?.active
  ? 'Servicio activo al cierre del ticket'
  : 'Servicio inactivo al cierre del ticket';
```

**Se guarda en:**

* `TicketHistory.metadata`
* Evento `CLOSED`

📌 El frontend **NO envía** este valor
📌 El dominio **decide y persiste**

---

## 🧾 Historial de Eventos

Cada acción relevante genera un evento auditable:

| Evento         | Metadata                |
| -------------- | ----------------------- |
| CREATED        | Datos iniciales         |
| UPDATED        | Campos modificados      |
| STATUS_CHANGED | Cambios OPEN → RESOLVED |
| CLOSED         | serviceStatus + fecha   |
| CANCELLED      | Motivo                  |

✔️ Ordenado cronológicamente
✔️ Exportable (pendiente UI)

---

## 📊 Dashboard — Cambios Clave

### Scope

* Siempre `scope: 'all'`

### Filtros activos

* RFC (real)
* Estado
* Impacto
* Rango de fechas
* Orden (reciente / antiguo / impacto)

### Resultado

* Muestra **actividad real del sistema**
* Limita a últimos 10 para performance
* Ordenamiento en frontend

---

## 🧠 Principios Aplicados

* **Dominio > UI**
* **Backend decide reglas críticas**
* **Frontend solo solicita intención**
* **Una vista = una responsabilidad**
* **Nada “mágico” ni implícito**

---

## ✅ Estado Final del Día

### 🟢 Estable

* TicketService
* TicketController
* TicketList
* Dashboard
* Filtros RFC / Código / Estado / Impacto
* Transiciones de estado
* Historial

### 🟡 Pendiente (no bloqueante)

* UI de metadata en historial
* Exportación PDF
* Auditoría avanzada

---

## 🧭 Próximos pasos sugeridos

1. Documentar **Analytics** con mismo scope global
2. Implementar **debounce** en filtros
3. Unificar **exportaciones** (PDF / CSV)
4. Pruebas de carga sobre filtros combinados

---
