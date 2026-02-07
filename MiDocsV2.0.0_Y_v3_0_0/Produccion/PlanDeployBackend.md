
---

# 🗓️ CHECKLIST OPERATIVO — **28 DE ENERO**

## Backend v2.0.0 — Railway

> **Estado inicial asumido:**
> ✔ Auditoría backend cerrada
> ✔ Sin deuda técnica bloqueante
> ✔ Integración LibreNMS validada a nivel código
> ✔ GO técnico aprobado

---

## 🟢 DÍA 1 — FREEZE + PREPARACIÓN (MAÑANA)

### 1️⃣ Freeze técnico definitivo (local)

⏱️ *Objetivo: dejar el repo intocable*

* [ ] Confirmar rama estable (`main` o `release/v2.0.0`)
* [ ] Verificar que **NO hay commits pendientes**
* [ ] Eliminar / corregir:

  * Referencias a `v1.0.0`
  * Comentarios de demo
  * Flags temporales
* [ ] Confirmar:

  * No TODO críticos
  * No lógica provisional
* [ ] Declarar freeze:

  > A partir de aquí **solo hotfix crítico documentado**

📌 Resultado esperado: **código congelado**

---

### 2️⃣ Versionado formal

* [ ] Crear tag:

```bash
git tag v2.0.0
git push origin v2.0.0
```

* [ ] Verificar tag en remoto
* [ ] README actualizado con:

  * Estado real del backend
  * Módulos cerrados
  * Deuda técnica **no bloqueante**
  * Alcance explícito v2.0.0

📌 Resultado esperado: **versión oficial publicada**

---

### 3️⃣ Verificación Prisma / DB (local)

* [ ] Ejecutar:

```bash
npx prisma migrate status
```

* [ ] Confirmar:

  * Sin migraciones pendientes
  * `schema.prisma` definitivo
* [ ] Confirmar que **NO habrá cambios estructurales DB** en v2.0.0

📌 Resultado esperado: **DB congelada**

---

### 4️⃣ Preparación Railway (SIN deploy aún)

* [ ] Proyecto Railway creado / existente
* [ ] Repo backend conectado
* [ ] Variables configuradas:

  * `DATABASE_URL`
  * `JWT_SECRET`
  * `JWT_EXPIRES`
  * `LIBRENMS_TOKEN`
  * `NODE_ENV=production`
* [ ] `.env.example` validado 1:1

📌 Resultado esperado: **Railway listo para levantar**

---

### 🔒 CHECKPOINT 1 — FIN DÍA 1

Antes de seguir:

✔ Repo congelado
✔ Tag creado
✔ Prisma limpio
✔ Railway listo

👉 **Si algo falla aquí → SE DETIENE TODO**

---

## 🟡 DÍA 2 — DEPLOY + VALIDACIÓN (MISMO DÍA, TARDE)

### 5️⃣ Deploy en Railway

* [ ] Iniciar deploy desde Railway
* [ ] Verificar:

  * Build exitoso
  * No warnings críticos
* [ ] Ejecutar migraciones
* [ ] Ejecutar seed productivo

📌 **No avanzar si el seed falla**

---

### 6️⃣ Validación de arranque

* [ ] Backend levanta sin crash
* [ ] Endpoint `/health` responde
* [ ] Logs iniciales:

  * Sin errores silenciosos
  * Sin payload sensible

📌 Guardar logs del primer arranque (referencia histórica)

---

### 7️⃣ Smoke tests críticos (manuales)

#### Auth

* [ ] Login exitoso
* [ ] JWT válido
* [ ] Acceso protegido sin token → 401

#### Core

* [ ] Crear ticket manual
* [ ] Cambiar estado (OPEN → RESOLVED)
* [ ] Cancelar ticket con motivo
* [ ] TicketHistory se crea SIEMPRE

#### Integración

* [ ] Endpoint LibreNMS protegido
* [ ] Error claro si falta contrato NMS
* [ ] No cierres implícitos

---

### 8️⃣ Observabilidad mínima

* [ ] Logs claros
* [ ] Sin `console.log` innecesarios
* [ ] Errores externos controlados (`try/catch`)
* [ ] Sin errores 500 inesperados

---

### 🔒 CHECKPOINT 2 — FIN DÍA 2

✔ Backend corriendo en Railway
✔ Funcionalidad crítica validada
✔ Seeds correctos
✔ Logs limpios
✔ Sin deuda técnica nueva

👉 **Backend v2.0.0 = PRODUCCIÓN TÉCNICA ACTIVA**

---

## 🔵 DÍA 3 (CONDICIONAL AL FRONTEND)

> No se ejecuta hasta que el frontend esté listo para Vercel

* [ ] Estabilidad 24h
* [ ] Confirmar integración Front ↔ Back
* [ ] Decisión formal:

  * 🟢 GO on-prem
  * 🟡 Extender Railway
  * 🔴 Rollback documentado

---

## 🧾 CONCLUSIÓN IMPORTANTE

> **Sí**, correctamente:
> El checklist GO / NO-GO **ya fue satisfecho** con la auditoría profunda.
> El **28 de enero** es **ejecución**, no evaluación.
