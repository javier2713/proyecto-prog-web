# 🔗 Guía de Integración — Gestor de Tickets Datra v2.0.0

**Ejemplos prácticos y casos de uso para consumidores de la API**

---

## 📍 Endpoints Base

```
Desarrollo Local:    http://localhost:3000
Staging (Vercel):    https://app-staging.vercel.app
Producción On-Prem:  https://api.datra.local
```

Toda request requiere header:
```
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

---

## ✅ Flujos Principales

### 🔐 Flujo 1: Autenticación y Sesión

#### 1.1 Login
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "admin@datra.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Login successful",
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_in": "24h",
    "user": {
      "id": 1,
      "name": "Admin User",
      "email": "admin@datra.com",
      "role": "ADMIN"
    }
  }
}
```

**Guardar token:**
```javascript
// Frontend example
const token = response.data.data.access_token;
localStorage.setItem('auth_token', token);
```

#### 1.2 Usar Token en Requests
```bash
GET /users
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### 1.3 Token Expirado
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Token expired"
  }
}
```

**Acción:** Frontend intenta refresh automático, si falla redirige a login.

---

### 👥 Flujo 2: Gestión de Usuarios (ADMIN)

#### 2.1 Crear Usuario
```bash
POST /users
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Juan Pérez",
  "email": "juan@datra.com",
  "password": "password123",
  "role": "TECNICO"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 5,
    "name": "Juan Pérez",
    "email": "juan@datra.com",
    "role": "TECNICO",
    "active": true
  }
}
```

#### 2.2 Listar Usuarios
```bash
GET /users
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Admin User",
      "email": "admin@datra.com",
      "role": "ADMIN",
      "active": true
    },
    {
      "id": 5,
      "name": "Juan Pérez",
      "email": "juan@datra.com",
      "role": "TECNICO",
      "active": true
    }
  ]
}
```

#### 2.3 Actualizar Usuario (ADMIN)
```bash
PATCH /users/5
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Juan Carlos Pérez",
  "role": "INGENIERO",
  "active": true
}
```

#### 2.4 Ver Perfil Propio
```bash
GET /users/me
Authorization: Bearer <token>
```

#### 2.5 Actualizar Perfil Propio
```bash
PATCH /users/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Nuevo Nombre",
  "password": "newpassword123"
}
```

---

### 🏢 Flujo 3: Gestión de Clientes

#### 3.1 Crear Cliente
```bash
POST /clients
Authorization: Bearer <token>
Content-Type: application/json

{
  "rfc": "ABC123456XYZ",
  "clientNumber": "CLIENT-001",
  "companyName": "Empresa ABC S.A.",
  "businessName": "Razón Social ABC",
  "location": "Mexico City, CDMX"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "rfc": "ABC123456XYZ",
    "clientNumber": "CLIENT-001",
    "companyName": "Empresa ABC S.A.",
    "businessName": "Razón Social ABC",
    "location": "Mexico City, CDMX",
    "active": true
  }
}
```

#### 3.2 Buscar Clientes
```bash
GET /clients?q=ABC
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "rfc": "ABC123456XYZ",
      "clientNumber": "CLIENT-001",
      "companyName": "Empresa ABC S.A.",
      "active": true
    }
  ]
}
```

#### 3.3 Obtener Cliente por RFC
```bash
GET /clients/ABC123456XYZ
Authorization: Bearer <token>
```

#### 3.4 Actualizar Cliente
```bash
PATCH /clients/ABC123456XYZ
Authorization: Bearer <token>
Content-Type: application/json

{
  "companyName": "Empresa ABC Actualizada",
  "location": "Monterrey, NL"
}
```

---

### 📋 Flujo 4: Contratos de Servicio

#### 4.1 Crear Contrato
```bash
POST /service-contracts
Authorization: Bearer <token>
Content-Type: application/json

{
  "clientRfc": "ABC123456XYZ",
  "name": "GOLD",
  "priorityLevel": 1,
  "slaHours": 4
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "clientRfc": "ABC123456XYZ",
    "name": "GOLD",
    "priorityLevel": 1,
    "slaHours": 4,
    "active": true,
    "createdAt": "2026-02-12T10:00:00Z"
  }
}
```

#### 4.2 Listar Contratos de Cliente
```bash
GET /service-contracts/client/ABC123456XYZ
Authorization: Bearer <token>
```

#### 4.3 Actualizar Contrato
```bash
PATCH /service-contracts/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "priorityLevel": 2,
  "slaHours": 8
}
```

---

### 🎫 Flujo 5: Gestión Completa de Tickets

#### 5.1 Crear Ticket
```bash
POST /tickets
Authorization: Bearer <token>
Content-Type: application/json

{
  "clientRfc": "ABC123456XYZ",
  "serviceContractId": 1,
  "impactLevel": "HIGH",
  "problemDescription": "El servicio de telecomunicaciones está degradado",
  "requestedBy": "Contacto del Cliente",
  "contactInfo": "+52 55 1234 5678",
  "eventLocation": "Sucursal México City",
  "estimatedStart": "2026-02-12T10:30:00Z",
  "initialFindings": "Latencia elevada detectada"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 42,
    "code": "TKT-20260212-0042",
    "clientRfc": "ABC123456XYZ",
    "serviceContractId": 1,
    "status": "OPEN",
    "impactLevel": "HIGH",
    "problemDescription": "El servicio de telecomunicaciones está degradado",
    "createdAt": "2026-02-12T10:00:00Z"
  }
}
```

#### 5.2 Listar Tickets con Filtros
```bash
GET /tickets?scope=mine&status=OPEN&impact=CRITICAL&from=2026-02-01&to=2026-02-28
Authorization: Bearer <token>
```

**Parámetros:**
- `scope`: 'mine' o 'all'
- `status`: OPEN, RESOLVED, CLOSED, CANCELLED
- `impact`: CRITICAL, HIGH, MEDIUM, LOW, INFO
- `code`: búsqueda por código
- `rfc`: búsqueda por RFC de cliente
- `from`, `to`: rango de fechas ISO-8601

#### 5.3 Obtener Ticket Específico
```bash
GET /tickets/42
Authorization: Bearer <token>
```

#### 5.4 Actualizar Ticket (OPEN)
```bash
PATCH /tickets/42
Authorization: Bearer <token>
Content-Type: application/json

{
  "problemDescription": "Servicio con latencia crítica",
  "initialFindings": "Router principal sobrecargado",
  "probableRootCause": "Falla en enlace primario",
  "actionsTaken": "Switchover a enlace secundario realizado"
}
```

#### 5.5 Resolver Ticket (OPEN → RESOLVED)
```bash
POST /tickets/42/resolve
Authorization: Bearer <token>
Content-Type: application/json

{
  "actionsTaken": "Se reemplazó el router principal fallido",
  "additionalNotes": "Cliente reporta servicio normalizado",
  "correctiveAction": true
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 42,
    "code": "TKT-20260212-0042",
    "status": "RESOLVED",
    "resolvedAt": "2026-02-12T11:30:00Z"
  }
}
```

#### 5.6 Cerrar Ticket (RESOLVED → CLOSED)
```bash
POST /tickets/42/close
Authorization: Bearer <token>
Content-Type: application/json

{
  "serviceStatus": "Operación completamente normalizada, servicio OK"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 42,
    "code": "TKT-20260212-0042",
    "status": "CLOSED",
    "closedAt": "2026-02-12T12:00:00Z"
  }
}
```

#### 5.7 Cancelar Ticket (OPEN → CANCELLED)
```bash
POST /tickets/42/cancel
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Falsa alerta, cliente confirmó servicio operativo"
}
```

---

### 📊 Flujo 6: Auditoría e Historial

#### 6.1 Historial de Ticket Específico
```bash
GET /tickets/42/history
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "ticketId": 42,
      "eventType": "TICKET_CREATED",
      "fromStatus": null,
      "toStatus": "OPEN",
      "performedById": 5,
      "metadata": {
        "version": "v2",
        "problemDescription": "..."
      },
      "createdAt": "2026-02-12T10:00:00Z"
    },
    {
      "id": 2,
      "ticketId": 42,
      "eventType": "TICKET_UPDATED",
      "fromStatus": "OPEN",
      "toStatus": null,
      "performedById": 5,
      "metadata": {
        "version": "v2",
        "actionsTaken": "..."
      },
      "createdAt": "2026-02-12T10:30:00Z"
    },
    {
      "id": 3,
      "ticketId": 42,
      "eventType": "TICKET_RESOLVED",
      "fromStatus": "OPEN",
      "toStatus": "RESOLVED",
      "performedById": 5,
      "metadata": {
        "version": "v2",
        "actionsTaken": "..."
      },
      "createdAt": "2026-02-12T11:30:00Z"
    }
  ]
}
```

#### 6.2 Auditoría Global (ADMIN, INGENIERO)
```bash
GET /ticket-history?userId=5&eventType=TICKET_CREATED&from=2026-02-01&to=2026-02-28
Authorization: Bearer <token>
```

---

### 🔌 Flujo 7: LibreNMS Integration

#### 7.1 Registrar Alerta (desde LibreNMS)
```bash
POST /integrations/librenms/alert
X-LibreNMS-Token: your-librenms-token
Content-Type: application/json

{
  "alert_id": "12345",
  "alert_name": "CPU Usage High",
  "severity": "critical",
  "hostname": "router-01.datra.local",
  "ip": "192.168.1.1",
  "message": "CPU usage on router-01 is 95% (threshold: 85%)",
  "state": "firing",
  "timestamp": "2026-02-12T10:15:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Alert accepted"
  }
}
```

#### 7.2 Obtener Alertas Activas (desde UI)
```bash
GET /integrations/librenms/alerts/active
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "12345",
      "alertName": "CPU Usage High",
      "severity": "CRITICAL",
      "hostname": "router-01.datra.local",
      "ip": "192.168.1.1",
      "message": "CPU usage on router-01 is 95%",
      "read": false,
      "resolved": false,
      "firedAt": "2026-02-12T10:15:00Z"
    }
  ]
}
```

#### 7.3 Marcar Alerta como Leída por Usuario
```bash
PATCH /integrations/librenms/alerts/12345
Authorization: Bearer <token>
Content-Type: application/json

{
  "read": true
}
```

#### 7.4 Notificación de Cierre (desde LibreNMS)
```bash
POST /integrations/librenms/alert/clear
X-LibreNMS-Token: your-librenms-token
Content-Type: application/json

{
  "alert_id": "12345",
  "alert_name": "CPU Usage High",
  "state": "recovered",
  "cleared_at": "2026-02-12T10:45:00Z"
}
```

---

### 📥 Flujo 8: Importación Masiva de Clientes (CSV)

#### 8.1 Preparar CSV
**archivo: clientes.csv**
```csv
clientRfc,clientNumber,companyName,businessName,location,contractName,priorityLevel,slaHours
ABC123456XYZ,CLIENT-001,Empresa ABC,Razón Social ABC,Mexico City,GOLD,1,4
DEF456789ABC,CLIENT-002,Empresa DEF,Razón Social DEF,Monterrey,SILVER,2,8
GHI789012DEF,CLIENT-003,Empresa GHI,Razón Social GHI,Guadalajara,BRONZE,3,24
```

#### 8.2 Enviar CSV
```bash
POST /admin/import-clients
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: @clientes.csv
```

**Response:**
```json
{
  "success": true,
  "data": {
    "clientsUpserted": 3,
    "serviceContractsUpserted": 3,
    "errors": []
  }
}
```

**Con errores:**
```json
{
  "success": true,
  "data": {
    "clientsUpserted": 2,
    "serviceContractsUpserted": 2,
    "errors": [
      {
        "row": 3,
        "reason": "Invalid RFC format"
      }
    ]
  }
}
```

---

## 🔴 Manejo de Errores

### Estructura de Error
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Descripción del error"
  }
}
```

### Códigos HTTP Comunes

| Código | Situación |
|--------|-----------|
| **200** | OK (GET, PATCH exitoso) |
| **201** | Created (POST exitoso) |
| **202** | Accepted (async, LibreNMS) |
| **204** | No Content (DELETE, PATCH sin body) |
| **400** | Bad Request (validación fallida) |
| **401** | Unauthorized (JWT expirado/inválido) |
| **403** | Forbidden (sin permisos) |
| **404** | Not Found (recurso no existe) |
| **409** | Conflict (RFC duplicado, etc.) |
| **500** | Server Error |

### Ejemplos de Error

**1. Sin autenticación**
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Missing or invalid JWT token"
  }
}
```

**2. Sin permisos**
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "No tienes permiso para crear usuarios"
  }
}
```

**3. Validación fallida**
```json
{
  "success": false,
  "error": {
    "code": "BAD_REQUEST",
    "message": "Email ya existe en el sistema"
  }
}
```

**4. Transición inválida**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_STATE",
    "message": "No puedes cerrar un ticket que está OPEN, debe estar RESOLVED primero"
  }
}
```

---

## 💡 Mejores Prácticas

### 1. Almacenamiento de Token
```javascript
// ✅ BIEN: localStorage con flag seguro
localStorage.setItem('auth_token', token);
localStorage.setItem('auth_expiry', expiryTime);

// ❌ MAL: en variables globales (se pierden en refresh)
window.authToken = token;
```

### 2. Headers en Axios
```javascript
const http = axios.create({
  baseURL: 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
    'x-librenms-token': process.env.REACT_APP_LIBRENMS_TOKEN,
  },
});

// Interceptor para JWT
http.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### 3. Manejo de Errores
```javascript
try {
  const response = await http.post('/tickets', ticketData);
  if (!response.data.success) {
    console.error('Error:', response.data.error.message);
  }
} catch (err) {
  if (err.response?.status === 401) {
    // Redirige a login
    window.location.href = '/login';
  } else if (err.response?.status === 403) {
    // Muestra mensaje de permisos
    showErrorModal('No tienes permisos para esta acción');
  }
}
```

### 4. Retry Logic
```javascript
export const retryRequest = async (fn, maxRetries = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === maxRetries - 1) throw err;
      await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
    }
  }
};

// Uso
await retryRequest(() => http.get('/tickets'));
```

---

## 📞 Soporte

- **Documentación Swagger:**  `http://localhost:3000/api-docs`
- **Contact:** tech-support@datra.com
- **Hora:** Lunes-Viernes, 9:00-16:00

---

**Última Actualización:** 12 de Febrero de 2026  
**Versión:** 1.0  
**Status:** 🟢 Producción
