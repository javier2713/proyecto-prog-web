
---

# 🚀 PLAN DE DEPLOY A PRODUCCIÓN — BACKEND

## **Gestor de Tickets DATRA v2.0.0 (FREEZE DEFINITIVO)**

**Backend:** Railway (producción técnica controlada)
**Frontend:** Local / Pre-prod (deploy en Vercel posterior)
**Estado del sistema:** Auditato, estable, sin deuda bloqueante
**Ventana crítica:** ⏳ *3 días restantes Railway Free*
**Objetivo final:** Backend **listo para operación real y on-prem**

---

## 🎯 OBJETIVO DEL PLAN (ACTUALIZADO)

Ejecutar un **deploy controlado, documentado y reversible** del backend **v2.0.0**, asegurando que:

* El backend quede **estructuralmente cerrado**
* No exista deuda técnica **bloqueante** (seguridad, integridad, acoplamiento)
* La versión **v2.0.0 quede congelada**
* Railway funcione como **producción técnica real**
* El sistema quede **listo para on-prem sin refactor**

📌 **Este plan NO agrega features.**
Solo **consolida, valida, congela y despliega**.

---

## 🧭 PRINCIPIOS RECTORES (NO NEGOCIABLES)

1️⃣ Backend es la **fuente de verdad absoluta**
2️⃣ Nada se despliega sin auditoría cerrada
3️⃣ Todo deploy debe ser **reversible**
4️⃣ Railway = **producción técnica temporal**
5️⃣ On-prem = **producción final contractual**

---

## 🗓️ CRONOGRAMA REALISTA — 3 DÍAS

### 🟢 DÍA 1 — FREEZE + PREPARACIÓN (HOY)

* Freeze técnico backend
* Actualizar repo (salir formalmente de v1.0.0 demo)
* Preparar Railway
* Checklist GO/NO-GO previo

---

### 🟡 DÍA 2 — DEPLOY RAILWAY + VALIDACIÓN

* Deploy backend v2.0.0
* Ejecutar migraciones + seeds
* Pruebas funcionales reales
* Smoke tests críticos
* Logs iniciales

---

### 🔵 DÍA 3 — ESTABILIZACIÓN + DECISIÓN

* Validar estabilidad 24h
* Confirmar integración Front ↔ Back
* Decisión formal:

  * 🟢 GO on-prem
  * 🟡 Extender Railway (cuenta institucional)
  * 🔴 Rollback documentado

---

# 1️⃣ FREEZE Y VERSIONADO BACKEND (OBLIGATORIO)

## 1.1 Congelamiento de código

### Acciones exactas

* [ ] Rama estable (`main` o `release/v2.0.0`)
* [ ] Eliminar referencias a **v1.0.0 demo**
* [ ] No commits experimentales
* [ ] Solo hotfix crítico documentado

📌 **Regla de freeze:**

> Después de este punto, **NO se agregan features**.

---

## 1.2 Versionado formal

* [ ] Crear tag Git:

```bash
git tag v2.0.0
git push origin v2.0.0
```

* [ ] README actualizado:

  * Estado real del sistema
  * Módulos cerrados
  * Deuda técnica documentada
  * Scope explícito

---

## 1.3 Prisma y base de datos

* [ ] `prisma migrate status` limpio
* [ ] No migraciones pendientes
* [ ] `schema.prisma` definitivo
* [ ] Sin cambios estructurales futuros en v2.0.0

📌 **La DB queda congelada con esta versión.**

---

# 2️⃣ CONFIGURACIÓN DE RAILWAY (PRE-DEPLOY)

## 2.1 Variables de entorno (OBLIGATORIAS)

Confirmar **exactamente** estas variables:

```env
DATABASE_URL=
JWT_SECRET=
JWT_EXPIRES=
LIBRENMS_TOKEN=
NODE_ENV=production
```

📌 `.env.example` debe reflejar **1:1** esto.

---

## 2.2 Seguridad mínima

* [ ] `JWT_SECRET` fuerte
* [ ] `LIBRENMS_TOKEN` único
* [ ] No secrets hardcodeados
* [ ] Logs sin payload sensible

---

# 3️⃣ SEEDS PRODUCTIVOS (1.2 CERRADO)

Confirmar ejecución **idempotente** de:

* [ ] Usuarios base:

  * ADMIN
  * INGENIERO
  * TECNICO
* [ ] Cliente técnico `NMS`
* [ ] Contrato técnico activo para NMS
* [ ] Clientes técnicos de prueba (2)
* [ ] Servicios activos por cliente

📌 **Sin seed = NO producción segura.**

---

# 4️⃣ CHECKLIST BACKEND — GO / NO-GO

## 4.1 Autenticación y seguridad

* [ ] Login real funciona
* [ ] JWT válido
* [ ] Guards aplicados en TODOS los endpoints
* [ ] Roles aplicados correctamente
* [ ] Endpoints protegidos

---

## 4.2 Core funcional

* [ ] Crear ticket manual
* [ ] Cambiar estados (OPEN → RESOLVED → CLOSED)
* [ ] Cancelar ticket con motivo
* [ ] Historial SIEMPRE se crea
* [ ] Metadata consistente
* [ ] Auditoría global funciona

---

## 4.3 Integraciones

* [ ] Endpoint LibreNMS protegido
* [ ] Error claro si falta contrato NMS
* [ ] Transacciones completas
* [ ] Sin errores silenciosos

---

## 4.4 Observabilidad

* [ ] Logs claros
* [ ] Sin console.log innecesarios
* [ ] Errores críticos visibles
* [ ] Healthcheck responde

👉 **Si algo falla aquí → NO deploy.**

---

# 5️⃣ PROCEDIMIENTO DE DEPLOY EN RAILWAY (PASO A PASO)

1️⃣ Conectar repositorio backend a Railway
2️⃣ Configurar variables de entorno
3️⃣ Build exitoso
4️⃣ Ejecutar migraciones Prisma
5️⃣ Ejecutar seed
6️⃣ Verificar endpoint `/health`
7️⃣ Guardar logs del primer arranque

📌 **Guardar snapshot mental del estado inicial.**

---

# 6️⃣ VALIDACIÓN POST-DEPLOY (OBLIGATORIA)

### Smoke tests inmediatos

* [ ] Login
* [ ] Crear ticket
* [ ] Cambiar estado
* [ ] Historial visible
* [ ] Error controlado en caso inválido

---

### Estabilidad (primeras 24h)

* [ ] No crashes
* [ ] No loops
* [ ] No errores 500
* [ ] Logs limpios

---

# 7️⃣ PLAN DE CONTINGENCIA

## 7.1 Si algo falla

* Rollback al commit previo
* NO tocar DB sin script
* Documentar incidente

---

## 7.2 Si expira Railway

* Opción A: cuenta institucional
* Opción B: snapshot DB
* Opción C: acelerar on-prem

---

# 8️⃣ CRITERIO FORMAL DE ACEPTACIÓN — BACKEND

El backend **v2.0.0 queda oficialmente CERRADO** cuando:

✔️ Deploy exitoso
✔️ Seeds correctos
✔️ Sin deuda técnica bloqueante
✔️ Integración 1:1 con frontend
✔️ Auditoría documentada
✔️ Freeze respetado

---

## 🟢 **BACKEND v2.0.0 — PROD READY (RAILWAY)**

📌 A partir de aquí:

➡️ Se hace hardening final del frontend
➡️ Deploy frontend en Vercel
➡️ Preparación on-prem
➡️ v3.x puede avanzar sin riesgo

---
