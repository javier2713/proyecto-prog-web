
---

# 🗓️ PLAN DE CIERRE — 25 DE ENERO

**Objetivo del día:**
👉 Backend y Frontend **integrados 1:1**, estables, documentados y listos para **deploy en producción**, dejando **solo**:

* Import CSV (frontend)
* Pruebas reales con LibreNMS
  como pendientes explícitos.

---

## 🎯 ESTADO DESEADO AL FINAL DEL 25

Al cerrar el día deberías poder decir:

> ✔ El backend está listo para producción
> ✔ El frontend refleja correctamente tickets automáticos
> ✔ La integración LibreNMS está cerrada técnicamente
> ✔ El sistema es deployable on-prem
> ✔ v2.0.0 entra en **fase de estabilización**
> ✔ v3.0.0 puede avanzar en paralelo sin riesgo

---

# 1️⃣ BACKEND — CIERRE DEFINITIVO (PRIORIDAD MÁXIMA)

### 1.1 Revisión estructural final

Checklist:

* [ ] `LibreNmsModule` aislado y claro
* [ ] Guard aplicado en **todos** los endpoints
* [ ] Transacciones completas (`$transaction`)
* [ ] No lógica de dominio en controllers
* [ ] Errores críticos bien lanzados (no silenciosos)

📌 Si esto está bien → backend **cerrado**.

---

### 1.2 Seeds y configuración productiva

Obligatorio para deploy:

* [ ] Cliente `NMS` seed
* [ ] Contrato técnico activo
* [ ] `LIBRENMS_TOKEN` en `.env.example`
* [ ] Documentar variable de entorno

👉 Sin esto **no hay producción segura**.

---

### 1.3 Auditoría y trazabilidad

Validar:

* [ ] Historial se crea siempre
* [ ] Metadata consistente
* [ ] `source = LIBRENMS` inmutable
* [ ] No hay “cierre implícito” del ticket

---

### 1.4 Hardening ligero (sin sobreingeniería)

Solo lo justo:

* [ ] `try/catch` donde el error sea externo (LibreNMS)
* [ ] Logs claros si falta contrato técnico
* [ ] No logs de payload crudo en consola (solo DB)

---

## 2️⃣ FRONTEND — INTEGRACIÓN 1:1 (PRIORIDAD ALTA)

### 2.1 Visibilidad clara de tickets automáticos

Checklist:

* [ ] Badge `LibreNMS`
* [ ] Color o ícono diferenciado
* [ ] Texto claro: “Ticket automático”

El usuario **no debe confundirse**.

---

### 2.2 Vista de detalle (clave para operación)

Verificar que el usuario pueda:

* [ ] Ver historial completo
* [ ] Identificar alerta original
* [ ] Ver timestamps
* [ ] Tomar acciones normales (estado, notas)

👉 Si un operador puede trabajar sin preguntar, está bien.

---

### 2.3 Flujo humano intacto

Confirmar:

* [ ] Puede cambiar estado
* [ ] Puede cerrar ticket
* [ ] LibreNMS no reaparece después

---

## 3️⃣ INTEGRACIÓN BACK ↔ FRONT (VALIDACIÓN CRÍTICA)

### 3.1 Prueba manual simulada

Sin LibreNMS real todavía:

* [ ] POST `/integrations/librenms/alert`
* [ ] Ticket aparece en frontend
* [ ] Historial correcto
* [ ] POST `/alert/clear`
* [ ] Historial UPDATED sin cierre

📌 Esto valida el **flujo completo 1:1**.

---

## 4️⃣ DOCUMENTACIÓN DE CIERRE (NO SALTAR)

### 4.1 Estado del sistema

Agregar nota clara:

> **Pendientes conocidos:**
>
> * Import CSV (Frontend)
> * Pruebas reales con LibreNMS

Nada más.

---

### 4.2 Versión y narrativa

Importante para ti y para la empresa:

* v2.0.0 → **Operativa / Integrada**
* v3.0.0 → Evolución (no bloqueante)

---

## 5️⃣ PREPARACIÓN PARA DEPLOY (FIN DEL DÍA)

### 5.1 Checklist deploy backend

* [ ] `.env.example` completo
* [ ] Prisma migraciones limpias
* [ ] Seed reproducible
* [ ] Sin datos hardcodeados

---

### 5.2 Checklist deploy frontend

* [ ] Build sin warnings
* [ ] Variables documentadas
* [ ] Flags visuales confirmados

---

## 6️⃣ LO QUE QUEDA PARA LUNES 26

### Trabajo realista del lunes:

* 🟡 Import CSV (Frontend)
* 🟡 Pruebas reales con LibreNMS
* 🟢 Deploy staging / on-prem test
* 🟢 Ajustes mínimos post-deploy

👉 Nada estructural. Solo validación.

---

## 7️⃣ RIESGOS CONTROLADOS (TRANQUILIDAD)

✔ LibreNMS no bloquea deploy
✔ CSV no bloquea operación inicial
✔ SLA no bloquea producción
✔ Sistema usable desde día 1

---
