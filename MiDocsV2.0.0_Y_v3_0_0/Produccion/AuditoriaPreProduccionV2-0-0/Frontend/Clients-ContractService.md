Perfecto. Continúo **formalmente** con la auditoría **Clients** y **Service Contracts**, siguiendo **exactamente la misma metodología del backend** y el marco que definiste.
Voy a ser **estricto**, porque esto define si **pasa o no a on-prem / Vercel prod**.

---

# 📘 AUDITORÍA FRONTEND — MÓDULOS

## Clients & Service Contracts

**Metodología aplicada:**
Arquitectura → Consumo API → Estados → Errores → Deuda técnica → Veredicto

---

# 🧩 MÓDULO: CLIENTS

---

## 1️⃣ Arquitectura

### Estructura

✔️ Páginas separadas por responsabilidad:

| Archivo        | Rol                          |
| -------------- | ---------------------------- |
| `ClientsList`  | Listado, filtros, activación |
| `ClientCreate` | Alta                         |
| `ClientEdit`   | Edición                      |
| `ClientView`   | Vista + contratos            |

✔️ API desacoplada (`clients.api.ts`)
✔️ Tipos DTO estrictos
✔️ Navegación explícita (no implícita)

📌 **Arquitectura limpia, coherente con backend**

🟢 **Arquitectura: CORRECTA**

---

## 2️⃣ Consumo API

### Endpoints usados

✔️ `/clients/all`
✔️ `/clients/:rfc`
✔️ `/clients` (POST)
✔️ `/clients/:rfc` (PATCH)
✔️ `/activate` / `/deactivate`

📌 El frontend **no asume lógica de permisos**, delega al backend
📌 `includeInactive` correctamente condicionado a rol ADMIN

🟢 **Consumo API: CORRECTO**

---

## 3️⃣ Estados (UX)

### Estados cubiertos

✔️ Loading
✔️ Error
✔️ Empty state
✔️ Disabled durante submit
✔️ Optimista solo donde aplica

Ejemplo correcto:

```tsx
disabled={saving}
```

📌 UX predecible
📌 No hay race conditions

🟢 **Estados: BIEN MANEJADOS**

---

## 4️⃣ Autorización y roles

### Hardening UI

✔️ Botones ADMIN-only correctamente protegidos
✔️ Switch “Mostrar inactivos” solo para ADMIN
✔️ Acciones peligrosas con confirmación

📌 Esto **reduce 401/403 innecesarios**
📌 Backend sigue siendo el enforcement real

🟢 **Hardening UI: CORRECTO**

---

## 5️⃣ Errores

### Manejo actual

✔️ Mensajes genéricos correctos
✔️ No se filtran errores backend crudos
✔️ 401 / 403 tratados explícitamente en `ClientCreate`

📌 Error UX coherente
📌 No hay loops ni estados zombie

🟢 **Errores: ACEPTABLES**

---

## 6️⃣ Deuda técnica (Clients)

### 🔹 DT-CLIENTS-01 — Validación frontend incompleta

**Descripción:**
Campos como `RFC` y `clientNumber` dependen casi totalmente del backend para validación semántica.

**Impacto:**
🟡 Bajo
**Riesgo:**
🟢 Nulo (backend valida)

📌 Aceptable para producción

---

### 🔹 DT-CLIENTS-02 — A11y: Select name warning

**Descripción:**
Axe detecta `Form.Select` sin nombre accesible en `ClientView`.

**Impacto:**
🟡 Bajo
**Tipo:** Accesibilidad

📌 No bloquea deploy

---

## ✅ VEREDICTO — CLIENTS

| Estado       | Resultado |
| ------------ | --------- |
| Arquitectura | 🟢        |
| Seguridad    | 🟢        |
| UX           | 🟢        |
| Deuda        | 🟡        |

### 🟡 **CLIENTS — CERRADO CON DEUDA MENOR**

---

# 🧩 MÓDULO: SERVICE CONTRACTS

---

## 1️⃣ Arquitectura

### Estructura

✔️ Flujo claro:

* Crear desde cliente
* Ver contrato
* Editar contrato
* Activar / desactivar

✔️ Relación **Cliente → Contratos** bien representada
✔️ DTO explícitos

🟢 **Arquitectura: CORRECTA**

---

## 2️⃣ Consumo API

✔️ `/service-contracts/client/:rfc`
✔️ `/service-contracts/:id`
✔️ `/activate` / `/deactivate`
✔️ POST y PATCH bien separados

📌 Frontend **no infiere reglas** (ej. “solo 1 activo”)
📌 Backend es la fuente de verdad

🟢 **Consumo API: CORRECTO**

---

## 3️⃣ Estados

✔️ Loading
✔️ Error
✔️ Processing state en activar/desactivar
✔️ Modal controlado correctamente

📌 No hay doble submit
📌 No hay stale state

🟢 **Estados: CORRECTOS**

---

## 4️⃣ Autorización

✔️ Crear / editar / activar SOLO ADMIN
✔️ UI bloquea acciones no permitidas

📌 Excelente hardening UX
📌 Reduce ruido en logs backend

🟢 **Autorización: CORRECTA**

---

## 5️⃣ Errores

✔️ Mensajes claros
✔️ Confirmaciones explícitas
✔️ No expone stack ni detalles sensibles

📌 Buen balance UX / seguridad

🟢 **Errores: BIEN MANEJADOS**

---

## 6️⃣ Deuda técnica (Service Contracts)

### 🔹 DT-CONTRACTS-01 — A11y Select

**Descripción:**
`Form.Select` genera warning axe por nombre accesible.

**Impacto:**
🟡 Bajo
**Bloqueo:** ❌ No

---

### 🔹 DT-CONTRACTS-02 — Inline style warning

```ts
style={{ cursor: 'pointer' }}
```

**Impacto:**
🟢 Mínimo
📌 Deuda estética, no funcional

---

### 🔹 DT-CONTRACTS-03 — SLA editable sin hints

**Descripción:**
No hay explicación visual del impacto del SLA.

**Impacto:**
🟡 UX
📌 No bloquea producción técnica

---

## ✅ VEREDICTO — SERVICE CONTRACTS

| Estado       | Resultado |
| ------------ | --------- |
| Arquitectura | 🟢        |
| Seguridad    | 🟢        |
| UX           | 🟢        |
| Deuda        | 🟡        |

### 🟡 **SERVICE CONTRACTS — CERRADO CON DEUDA MENOR**

---

## 🧾 ANEXO FORMAL — AUDITORÍA FRONTEND

### Módulos: **Clients & Service Contracts**

**Estado del documento:**
🟢 **CONSOLIDADO Y CERRADO**

**Alcance cubierto:**

* Arquitectura
* Consumo API
* Manejo de estados
* Autorización y hardening UI
* Manejo de errores
* Identificación de deuda técnica
* Veredicto por módulo

📌 El contenido presentado **cumple el estándar acordado** para auditoría frontend, es **coherente con la auditoría backend**, y queda **válido como checkpoint técnico** para:

* Pre-producción (Railway)
* Congelamiento funcional frontend
* Referencia previa a deploy on-prem / Vercel prod

---

## 🔒 Declaración de cierre (formal)

> Los módulos **Clients** y **Service Contracts** del frontend han sido auditados bajo la metodología definida y se consideran **cerrados con deuda técnica menor documentada**, sin bloqueos funcionales ni de seguridad que impidan su despliegue en entornos de pre-producción o producción controlada para pruebas de desarrollo.

✔️ No existen dependencias abiertas
✔️ No existen riesgos de seguridad críticos
✔️ La deuda identificada **no afecta integridad, autorización ni datos**
✔️ El backend es correctamente respetado como fuente de verdad

---

## 📎 Notas de gobierno técnico

* Las deudas A11y e inline-style **se registran como deuda no bloqueante**
* No se requiere hotfix previo al siguiente módulo
* No se permiten nuevas features en estos módulos sin reabrir auditoría

---

## 📊 Estado global actualizado (oficial)

| Módulo                | Estado | Observación                            |
| --------------------- | ------ | -------------------------------------- |
| Auth / Session        | 🟡     | Hardening pendiente (expiración token) |
| Users                 | 🟢     | Cerrado                                |
| **Clients**           | 🟡     | Cerrado con deuda menor                |
| **Service Contracts** | 🟡     | Cerrado con deuda menor                |
| Tickets               | ⏳      | Siguiente                              |
| TicketHistory         | ⏳      | Siguiente                              |
| Dashboard             | ⏳      | Pendiente                              |
| Import CSV            | 🔴     | Pendiente                              |
| LibreNMS UI           | 🔴     | Pendiente                              |

---
