
---

# 🚀 FRONTEND — HARDENING FINAL + CHECKLIST DE DEPLOY (VERCEL)

**Contexto:**

* Backend **v2.0.0** auditado, estable y documentado
* Sin deuda técnica bloqueante
* Integración Front ↔ Back **1:1 validada**
* LibreNMS y CSV fuera del scope inmediato
* Objetivo: **deploy seguro, reproducible y sin sorpresas**

---

## 🧭 ORDEN CORRECTO DE EJECUCIÓN

1️⃣ Backend estable en Railway (prod-like)
2️⃣ Validar contratos reales desde Front
3️⃣ Hardening final Front
4️⃣ Deploy Front en Vercel
5️⃣ Smoke tests reales
6️⃣ Freeze v2.0.0
7️⃣ Preparar on-prem

---

# 1️⃣ HARDENING FINAL FRONTEND (OBLIGATORIO)

## 1.1 Manejo de expiración de sesión (DT-AUTH-01)

### Objetivo

Evitar UX inconsistente cuando el token expira.

### Acción concreta (única requerida)

**En `http.ts` interceptor de respuesta:**

* Detectar `401 UNAUTHORIZED`
* Ejecutar logout global
* Redirigir a `/login`

📌 **Política**:

* No retry
* No loop
* No alert innecesario

👉 Con esto:
✔️ RequireAuth vuelve a funcionar
✔️ UX consistente
✔️ Sin riesgo de seguridad

---

## 1.2 Bloqueo UI por rol (confirmación final)

✔️ Ya implementado correctamente
✔️ Confirmar que **NO exista**:

* navegación manual a rutas no permitidas
* botones visibles sin permiso

📌 Backend sigue siendo enforcement real

🟢 **Sin cambios necesarios**

---

## 1.3 Manejo global de errores UX

### Checklist mínimo

* [ ] 401 → logout + login
* [ ] 403 → mensaje “Acceso no autorizado”
* [ ] 404 → pantalla vacía controlada
* [ ] 409 → mensaje claro (ya implementado)
* [ ] Network error → mensaje genérico

📌 No mostrar:
❌ stack
❌ payload backend
❌ errores crudos

---

## 1.4 Logs frontend (producción)

### Política

* ❌ `console.log`
* ❌ `console.error` crudo
* ✔️ errores controlados solo en UI

📌 Vercel expone logs → **limpieza obligatoria**

---

## 1.5 Variables de entorno (frontend)

### Obligatorio en Vercel

```env
VITE_API_URL=https://backend-prod-url
```

📌 Reglas:

* Nunca hardcode
* Nunca `.env` subido
* Usar `.env.example`

---

## 1.6 Build y bundle sanity check

Antes de deploy:

```bash
npm run build
```

Checklist:

* [ ] Sin warnings críticos
* [ ] Sin imports rotos
* [ ] Assets cargan correctamente
* [ ] Dashboard carga sin errores

---

# 2️⃣ CHECKLIST DE DEPLOY FRONTEND — VERCEL

## 2.1 Preparación del repo

* [ ] Rama limpia (`main` o `release/v2.0.0`)
* [ ] Sin commits experimentales
* [ ] README actualizado
* [ ] `.env.example` correcto

---

## 2.2 Configuración en Vercel

### Proyecto

* Framework: **Vite**
* Output: `dist`
* Install command: `npm install`
* Build command: `npm run build`

---

### Variables de entorno

| Variable       | Valor               |
| -------------- | ------------------- |
| `VITE_API_URL` | URL Railway backend |

---

### Redirects (muy importante)

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

📌 Necesario para React Router

---

## 2.3 Deploy inicial

* [ ] Deploy exitoso
* [ ] No errores de build
* [ ] No errores 404 en rutas internas

---

## 2.4 Smoke tests post-deploy (OBLIGATORIOS)

### Autenticación

* [ ] Login válido
* [ ] Logout manual
* [ ] Expiración simulada (invalidar token)
* [ ] Redirección a login

---

### Roles

* [ ] ADMIN → acceso completo
* [ ] INGENIERO → sin admin
* [ ] TECNICO → solo permitido

---

### Módulos críticos

* [ ] Dashboard carga
* [ ] Lista tickets global
* [ ] Crear ticket
* [ ] Cambiar estado ticket
* [ ] Historial visible
* [ ] Analytics carga

---

## 2.5 Monitoreo inicial (primeras 24h)

* [ ] Ver logs Vercel
* [ ] Ver errores de red
* [ ] Confirmar que no hay loops 401
* [ ] Confirmar navegación fluida

---

# 3️⃣ CRITERIOS DE ACEPTACIÓN — FRONTEND PROD READY

El frontend se considera **LISTO PARA PRODUCCIÓN** si:

✔️ No hay errores críticos
✔️ UX consistente ante expiración
✔️ Roles respetados
✔️ Backend es la única fuente de verdad
✔️ Deploy reproducible
✔️ Documentación cerrada

---

# 🟢 VEREDICTO PRELIMINAR

| Área             | Estado                  |
| ---------------- | ----------------------- |
| Arquitectura     | 🟢                      |
| Seguridad        | 🟢                      |
| UX               | 🟢                      |
| Integración      | 🟢                      |
| Hardening        | 🟡 (1 acción pendiente) |
| Deploy readiness | 🟢                      |

---

## 🟡 **FRONTEND LISTO PARA DEPLOY EN VERCEL**

*(una vez aplicado DT-AUTH-01)*

---
