
---

# 🔐 AUDITORÍA PROFUNDA — FRONTEND

## Módulo: **Auth / Session**

---

## 1️⃣ Arquitectura de autenticación

### Diseño actual

✔️ **Muy bien pensado**, esto es importante decirlo:

* `AuthContext` = **contrato puro**
* `AuthProvider` = **estado + side effects**
* `RequireAuth` = **guard declarativo**
* `RequireRole` = **autorización**
* `http.ts` = **infraestructura**
* `AppNavBar` = **UX reactiva al estado**

📌 No hay:

* lógica de navegación dentro del contexto
* acoplamiento con React Router
* side-effects ocultos

🟢 **Arquitectura: LIMPIA Y CORRECTA**

---

## 2️⃣ Flujo real de sesión (paso a paso)

### 2.1 Bootstrap inicial

```ts
useEffect(() => {
  const storedToken = localStorage.getItem(...)
  const storedUser = localStorage.getItem(...)
```

✔️ Correcto:

* sesión persistente
* validación mínima de contrato
* limpieza defensiva

⚠️ **Importante**:
Aquí **NO se valida expiración del token** (normal en frontend)

👉 Se asume:

> “el backend decide si sigue siendo válido”

✔️ Esto es **correcto por diseño**

---

### 2.2 Login

```ts
loginRequest → guarda token + user → status = authenticated
```

✔️ Limpio
✔️ Sin lógica extra
✔️ Fuente única: backend

🟢 **Login: CORRECTO**

---

### 2.3 Logout (manual)

```ts
logout() {
  localStorage.removeItem(...)
  setStatus('unauthenticated')
}
```

✔️ Correcto
✔️ Sin llamadas backend (JWT stateless)

📌 **RESPUESTA A TU DUDA**

> “¿Por qué el logout no aparece en logs del backend?”

👉 **Porque nunca toca el backend.**
Es un **logout puramente cliente**.

🟢 Esto es **esperado y correcto**.

---

## 3️⃣ Guards de rutas

### RequireAuth

```tsx
if (status === 'unauthenticated') {
  <Navigate to="/login" />
}
```

✔️ Declarativo
✔️ Sin parpadeos
✔️ Preserva ruta original

🟢 **Excelente guard**

---

### RequireRole

✔️ Se ejecuta **después** de RequireAuth
✔️ Bloquea rutas no permitidas
✔️ Redirige a `/dashboard`

🟢 Correcto

---

## 4️⃣ Menú y UI (hardening por rol)

### AppNavBar

```ts
MENU_ITEMS.filter(item => item.roles.includes(user.role))
```

✔️ Muy bien:

* evita clicks inválidos
* reduce errores 403/401
* UX limpia

📌 Esto es **hardening UI**, no seguridad real
(y está bien así)

🟢 **UI por rol: CORRECTA**

---

## 5️⃣ HTTP Interceptor (clave del problema)

### Lo que SÍ hace bien

✔️ Adjunta token automáticamente
✔️ Normaliza errores
✔️ Distingue:

* 401
* 403
* 409
* network

🟢 Infraestructura sólida

---

### ❌ Lo que NO hace (y por qué ves el bug)

```ts
case 401:
  normalizedError.code = 'UNAUTHORIZED';
  return Promise.reject(normalizedError);
```

📌 **Aquí está el origen exacto del problema**

Cuando:

* el token expira
* o el backend lo invalida

👉 El interceptor:

* **NO limpia sesión**
* **NO notifica AuthContext**
* **NO redirige**

Entonces:

* `status` sigue siendo `authenticated`
* UI sigue montada
* llamadas empiezan a fallar con 401
* RequireAuth **NO se entera**

🧠 **Esto es el bug raíz**

---

## 6️⃣ Por qué NO redirige al login al expirar sesión

### Resumen técnico

| Capa                  | Estado |
| --------------------- | ------ |
| Token expira          | ✅      |
| Backend responde 401  | ✅      |
| Axios detecta error   | ✅      |
| AuthContext se entera | ❌      |
| status cambia         | ❌      |
| RequireAuth actúa     | ❌      |

📌 **No hay puente entre axios → AuthContext**

---

## 7️⃣ Seguridad (evaluación realista)

✔️ No hay fuga de datos
✔️ No hay elevación de privilegios
✔️ Backend sigue siendo el enforcement
✔️ UI bloquea lo indebido

📌 Esto **NO es un bug de seguridad**, es **hardening UX / sesión**

🟢 **Seguridad: APROBADA**

---

## 8️⃣ Deuda técnica FORMAL 

### 🔹 DT-AUTH-01 — Manejo de expiración de sesión

**Descripción:**
Cuando el backend responde `401 UNAUTHORIZED`, la sesión frontend no se invalida automáticamente, lo que provoca que el usuario permanezca en estado autenticado hasta realizar una acción manual.

**Impacto:**

* UX inconsistente
* Errores repetidos 401
* No redirección a login

**Riesgo:**
🟡 Bajo (no seguridad)

**Acción correctiva propuesta:**

* En interceptor HTTP:

  * limpiar `localStorage`
  * notificar `AuthContext.logout()`
  * redirigir a `/login`

---

### 🔹 DT-AUTH-02 — Hardening UI por rol

**Descripción:**
La UI ya oculta opciones no autorizadas, evitando accesos indebidos que podrían generar errores `403` o `401`.

**Estado:**
🟢 Implementado correctamente
📌 Mantener como política

---

## 9️⃣ Accesibilidad (A11y)

El warning AXE:

```text
Select element must have an accessible name
```

✔️ Detectado
✔️ Causa conocida (React-Bootstrap)

📌 **Deuda menor**, no relacionada con auth

---

# ✅ VEREDICTO FINAL — AUTH / SESSION

| Área              | Estado       |
| ----------------- | ------------ |
| Arquitectura      | 🟢 Excelente |
| Login / Logout    | 🟢 Correcto  |
| Guards            | 🟢 Muy bien  |
| Roles / UI        | 🟢 Muy bien  |
| Expiración sesión | 🟡 Deuda     |
| Seguridad         | 🟢 Aprobada  |

---

## 🟡 **AUTH / SESSION CERRADO CON DEUDA CONTROLADA**

📌 **NO bloquea**:

* Railway
* Preproducción
* Deploy on-prem

📌 **Debe corregirse antes de operación 24/7**

---

# 🔐 ANEXO DE LOGIN Y DIAGNOSTICO DEL MODULO

## Módulo: **Auth / Session**

*(Anexo cerrado — versión final)*

---

## 🔟 Pantalla de Login (Login.tsx + Login.css)

### 10.1 Arquitectura del Login

✔️ **Separación correcta de responsabilidades**:

| Elemento       | Rol                          |
| -------------- | ---------------------------- |
| `Login.tsx`    | UX + captura de credenciales |
| `useAuth()`    | Lógica de autenticación      |
| `http.ts`      | Comunicación backend         |
| `AuthProvider` | Fuente única de estado       |
| `Login.css`    | Identidad visual Datra       |

📌 El Login **NO conoce**:

* tokens
* roles
* navegación condicional compleja
* lógica de backend

📌 El Login **solo orquesta UX**

🟢 **Arquitectura del Login: CORRECTA**

---

## 10.2 Flujo de Login (paso a paso real)

```ts
handleSubmit → login(email, password)
```

✔️ Flujo limpio y predecible:

1. Validación mínima HTML5
2. `loading` bloquea doble submit
3. `login()` delega completamente a AuthProvider
4. Navegación **solo en éxito**
5. Error UX genérico en fallo

📌 **Muy importante**:
No hay lógica de autenticación duplicada.

🟢 **Flujo: EXCELENTE**

---

## 10.3 Manejo de estado y UX

### Loading

✔️ Spinner claro
✔️ Botón deshabilitado
✔️ Inputs bloqueados

```tsx
disabled={loading}
```

📌 UX robusta ante latencia

---

### Error

✔️ Mensaje genérico
✔️ No filtra backend
✔️ Dismissible
✔️ Estado controlado

```ts
setError('Credenciales inválidas...')
```

📌 Seguridad + UX balanceadas

🟢 **Manejo de estado: CORRECTO**

---

## 10.4 Persistencia UX (detalle bien pensado)

```ts
localStorage.setItem('login_email', email);
```

✔️ Mejora UX real
✔️ No es información sensible
✔️ No afecta seguridad

📌 Detalle pequeño, pero profesional

🟢 **UX detail: BIEN IMPLEMENTADO**

---

## 10.5 Navegación post-login

```ts
navigate('/', { replace: true });
```

✔️ Evita volver a login con back
✔️ No rompe RequireAuth
✔️ No hay race conditions

📌 Navegación **declarativa y limpia**

🟢 **Routing post-login: CORRECTO**

---

## 10.6 Estilos y diseño (Login.css)

### Identidad visual

✔️ Branding Datra consistente
✔️ Overlay oscuro correcto
✔️ Contraste adecuado
✔️ Card centrada y clara

```css
.login-bg::before {
  background: rgba(15, 23, 42, 0.65);
}
```

📌 Visualmente profesional, no “template”

---

### Responsive

✔️ Layout colapsa correctamente
✔️ Logo se adapta
✔️ Card usable en móvil

📌 Responsive **real**, no solo media query

🟢 **Diseño: MUY BIEN RESUELTO**

---

## 10.7 Seguridad del Login

✔️ No guarda password
✔️ No loggea credenciales
✔️ No expone mensajes backend
✔️ Backend sigue siendo enforcement

📌 Login **no introduce riesgo adicional**

🟢 **Seguridad: APROBADA**

---

## 10.8 Accesibilidad (A11y)

✔️ Labels explícitos
✔️ Inputs semánticos
✔️ Spinner accesible

⚠️ Deuda menor heredada de Bootstrap (no crítica)

🟡 **A11y: ACEPTABLE**

---

## 📌 Integración con el problema de sesión (contexto)

El Login **NO es parte del bug de expiración**.

✔️ Login funciona correctamente
✔️ Logout manual funciona correctamente
❌ Falta reacción automática ante `401` global

📌 Correctamente aislado del problema DT-AUTH-01

---

## 🧾 ACTUALIZACIÓN — DEUDA TÉCNICA AUTH

### 🔹 DT-AUTH-01 — Manejo de expiración de sesión

*(sin cambios)*

### 🔹 DT-AUTH-02 — Hardening UI por rol

*(implementado correctamente)*

### 🔹 DT-AUTH-03 — Accesibilidad menor en formularios

*(no bloqueante)*

---

# ✅ VEREDICTO FINAL — AUTH / SESSION (ACTUALIZADO)

| Área                | Estado              |
| ------------------- | ------------------- |
| Arquitectura global | 🟢 Excelente        |
| Login UX            | 🟢 Excelente        |
| Logout              | 🟢 Correcto         |
| Guards              | 🟢 Muy bien         |
| UI por rol          | 🟢 Muy bien         |
| Expiración sesión   | 🟡 Deuda controlada |
| Seguridad           | 🟢 Aprobada         |

---

## 🟡 **AUTH / SESSION — ANEXO FORMAL CERRADO**

📌 Login **listo para producción**
📌 Auth **lista para Railway / pre-prod**
📌 Hardening pendiente **documentado y acotado**

---
