﻿
---

# 🎫 Gestor de Tickets DATRA — Backend

**Core Operativo y de Dominio del Sistema**

**Versión:** v2.0.0  
**Estado:** ✅ Congelado · Estable · Producción controlada  
**Rol:** Autoridad absoluta del dominio  

---

## 📌 Visión General

El **Backend del Gestor de Tickets DATRA** es el **núcleo operativo y de decisión del sistema**.  
Define, valida y gobierna **todas las reglas de negocio**, flujos de estado, permisos, auditoría y persistencia.

La versión **v2.0.0** representa un **dominio cerrado**, utilizado en operación real y preparado para despliegue on-premise sin reestructuración.

📌 Principio rector:

> **Si el backend no lo permite, no existe.**

---

## 🎯 Responsabilidades del Backend

- Validar autenticación y autorización (JWT + roles)
- Gobernar el ciclo de vida de tickets
- Garantizar auditoría completa e inmutable
- Exponer contratos HTTP estables
- Integrar sistemas externos de forma controlada
- Proteger la consistencia del modelo de datos

---

## 🧱 Stack Tecnológico

- **Node.js 18**
- **NestJS**
- **TypeScript**
- **Prisma ORM**
- **PostgreSQL**
- **JWT (JSON Web Token)**
- **Guards + Roles**
- Arquitectura modular por dominio

---

## 🧠 Principios Arquitectónicos

- Backend como **árbitro absoluto del dominio**
- Controllers sin lógica de negocio
- Reglas **exclusivamente en services**
- Persistencia gobernada por Prisma
- Historial **append-only**
- Sin eliminaciones físicas
- Sin mutaciones implícitas

📌 El frontend **consume contratos**, no lógica.

---

## 🔐 Seguridad

### Autenticación

- JWT firmado y validado en backend
- Payload mínimo (`sub`, `role`)
- Expiración configurable
- Validación de usuario activo en cada request

### Autorización por Roles

Roles definidos en v2.0.0:

| Rol        | Descripción |
|-----------|-------------|
| **ADMIN** | Control total del sistema |
| **TECNICO** | Operación diaria de tickets |
| **INGENIERO** | Análisis técnico y gestión avanzada |

📌 La autorización se valida:
- En guards (acceso)
- En services (regla de dominio)

---

## 🎫 Dominio de Tickets

### Ticket como Aggregate Root

El `Ticket` es el **aggregate root** del dominio de incidencias.

Responsabilidades:
- Validar su propio ciclo de vida
- Bloquear transiciones ilegales
- Emitir eventos obligatorios
- Mantener consistencia histórica

### Estados válidos (congelados)

```

OPEN → RESOLVED → CLOSED
OPEN → CANCELLED
RESOLVED → CANCELLED

```

❌ No existen:
- Estados intermedios
- Reaperturas
- Eliminaciones
- Mutaciones finales

---

## 📜 Auditoría — TicketHistory

- Registro **obligatorio** por evento
- Append-only
- Inmutable
- Ordenado cronológicamente
- Metadata versionada (`v2`)

Si el historial **no puede escribirse**, la operación **falla completa**.

📌 La auditoría es **fuente de verdad**, no la UI.

---

## 🔌 Integración con LibreNMS

### Rol real en v2.0.0

LibreNMS **NO crea tickets automáticamente**.

Flujo real:

1. LibreNMS genera una **alerta**
2. El backend la registra como `LibreNmsAlert`
3. El frontend muestra la alerta
4. El **usuario humano decide**:
   - Crear un ticket
   - Marcar alerta como vista
   - Marcar alerta como resuelta

📌 Objetivo:
> **Actuar antes de que el cliente real reporte la falla.**

LibreNMS es un **sistema de alerta temprana**, no un generador autónomo de incidencias.

---

## 🗄️ Modelo de Datos (Prisma)

📌 **Modelo congelado en v2.0.0**

Principios:
- No soft delete
- No cascadas destructivas
- Entidades con responsabilidad clara
- Enums tipados
- Relaciones explícitas

Entidades core:

- `User`
- `Client`
- `ServiceContract`
- `Ticket`
- `TicketHistory`
- `LibreNmsAlert`

📌 **Si no existe en Prisma, no existe en el sistema.**

---

## 📡 Endpoints

Los endpoints representan **acciones de dominio**, no CRUD genérico.

Ejemplos:

| Método | Endpoint |
|------|----------|
| POST | `/auth/login` |
| GET | `/tickets` |
| GET | `/tickets/:id` |
| POST | `/tickets` |
| PATCH | `/tickets/:id/status` |
| GET | `/tickets/:id/history` |
| GET | `/librenms/alerts` |

📌 Contratos HTTP **congelados en v2.0.0**.

---

## ☁️ Estado de Despliegue

Actualmente en **producción controlada en nube**:

- Backend: Railway
- Base de datos: PostgreSQL gestionado

📌 Este entorno valida:
- Dominio real
- Seguridad
- Auditoría
- Integraciones

---

## 🏢 Preparación On-Prem

El backend v2.0.0 está listo para:

- Despliegue en infraestructura local
- Contenerización
- Balanceo
- Hardening de red
- Escalamiento horizontal

Sin cambios estructurales requeridos.

---

## 🧪 Estado del Backend

| Área | Estado |
|----|--------|
| Dominio | ✅ Cerrado |
| Seguridad | ✅ Activa |
| Auditoría | ✅ Completa |
| Integraciones | ✅ Estables |
| Prisma | ✅ Congelado |
| Contratos | ✅ Estables |

---

## 🧭 Evolución Posterior (fuera de v2.0.0)

- Métricas y dashboards
- Automatización controlada
- Auditoría avanzada
- Nuevas integraciones externas

📌 Ninguna de estas afecta el core v2.0.0.

---

## 🏁 Conclusión

El **Backend del Gestor de Tickets DATRA v2.0.0** es:

- Estricto por diseño
- Predecible
- Auditable
- Seguro
- Preparado para operación real

Este README documenta **el estado real del backend**, no una intención futura.

---


## 🔧 Instalación y Configuración del Backend

### 1️⃣ Requisitos Previos

* Node.js 18+
* Prisma ORM** **v5.16.1**
* PostgreSQL 14+
* npm 9+

---

### 2️⃣ Instalación

```bash
cd gestor-tickets-datra
npm install
```

---

### 3️⃣ Configuración de Entorno

```bash
cp .env.example .env
```

Editar `.env`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/gestor_tickets?schema=public"
JWT_SECRET="SECRET_KEY"
PORT=3000
```

---

### 4️⃣ Prisma

```bash
npx prisma generate
npx prisma migrate dev
```

Opcional:

```bash
npx prisma studio
```

---

### 5️⃣ Ejecutar el Servidor

```bash
npm run start:dev
```

Servidor disponible en:

```
http://localhost:3000
```

Swagger (si está habilitado):

```
http://localhost:3000/api
```

---

## 🛠 Scripts Disponibles

```bash
npm run start        # Producción
npm run start:dev    # Desarrollo
npm run build        # Compilar proyecto
npm run test         # Tests unitarios
npm run prisma:studio
```

---

## 🔧 Instalación y Ejecución del Frontend

### 1️⃣ Requisitos Previos

* Node.js 18+
* npm 9+
* Backend operativo

---


### 2️⃣ Instalación

```bash
cd front-gestor-tickets
npm install
```

---

### 3️⃣ Configuración de Entorno

```bash
cp .env.example .env
```

Ejemplo:

```env
VITE_API_URL=http://localhost:3000
```

---

### 4️⃣ Ejecución en Desarrollo

```bash
npm run dev
```

Frontend disponible en:

```
http://localhost:5173
```

---

### 5️⃣ Build de Producción

```bash
npm run build
```

---

Excelente, aquí hiciste justo lo correcto: **traer el Prisma real y confrontarlo con la documentación**.
Ahora vamos a **alinear la sección de Diagrama Entidad–Relación al 100% con v2.0.0**, sin restos conceptuales de versiones anteriores.

Abajo te dejo **la sección completa ya corregida**, lista para **reemplazar íntegramente** la que tienes ahora.
👉 Está coherente con:

* Prisma v2.0.0 (tal cual lo pegaste)
* Dominio congelado
* Sin soft delete ficticio
* Sin estados inexistentes
* Sin ClientType, sin eliminaciones, sin snapshots falsos
* Con ServiceContract y LibreNmsAlert correctamente incorporados

---

## 📊 Diagrama Entidad–Relación (Base de Datos)

La base de datos del **Gestor de Tickets DATRA v2.0.0** está diseñada para soportar operación real con **auditoría estricta**, **control de roles**, **dominio cerrado** y **trazabilidad completa**, sin eliminaciones físicas ni mutaciones implícitas.

📌 El modelo refleja **exactamente** el esquema Prisma v2.0.0 congelado para producción.

---

## 🧱 Entidades del modelo

El sistema se compone de **seis entidades principales**:

* **User**
* **Client**
* **ServiceContract**
* **Ticket**
* **TicketHistory**
* **LibreNmsAlert**

Además, se utilizan **enums tipados** para estados, roles, impacto, eventos y catálogo de servicios.

---

### 👤 User

Representa a los usuarios del sistema con control estricto por rol.

**Roles soportados:**

* ADMIN
* TECNICO
* INGENIERO

**Responsabilidades dentro del dominio:**

* Crear tickets
* Cerrar tickets
* Cancelar tickets
* Ejecutar acciones auditables

**Relaciones clave:**

* Un usuario puede:

  * Crear múltiples tickets
  * Cerrar múltiples tickets
  * Cancelar múltiples tickets
* Un usuario puede generar **muchos eventos de auditoría** (`TicketHistory`)

📌 No existe eliminación de usuarios; solo desactivación lógica (`active`, `deactivatedAt`).

---

### 🏢 Client

Representa a los clientes de Datra, identificados de forma única por su **RFC**.

**Responsabilidades:**

* Agrupar contratos de servicio
* Asociar tickets a un cliente real
* Permitir trazabilidad histórica y filtros operativos

**Relaciones clave:**

* Un cliente puede tener **muchos contratos de servicio**
* Un cliente puede tener **muchos tickets**

📌 El RFC es la clave primaria y referencia estable en todo el sistema.

---

### 📄 ServiceContract

Representa un **servicio contratado formalmente** por un cliente.

**Características:**

* Catálogo controlado (`ServiceContractName`)
* Nivel de prioridad contractual
* SLA definido en horas
* Asociación directa a un cliente

**Relaciones clave:**

* Un cliente puede tener **muchos contratos**
* Un contrato puede estar asociado a **muchos tickets**

📌 El contrato define prioridad y SLA, no el ticket.

---

### 🎫 Ticket

Entidad central del sistema. Representa un incidente o evento operativo.

**Características principales:**

* Código único (`code`)
* Ciclo de vida cerrado:

  ```
  OPEN → RESOLVED → CLOSED
  OPEN → CANCELLED
  RESOLVED → CANCELLED
  ```
* Asociación obligatoria a:

  * Cliente
  * Contrato de servicio
* Origen del ticket (`MANUAL`, `LIBRENMS`, `IMPORTED`)
* Información estructurada de incidente, diagnóstico y cierre
* Relación explícita con usuarios según acción

📌 No existen:

* Estados intermedios
* Reaperturas
* Eliminaciones
* Soft delete

---

### 📜 TicketHistory

Registro **append-only** de auditoría.

**Propósito:**

* Registrar **cada evento relevante** del ticket
* Garantizar trazabilidad total
* Actuar como fuente de verdad histórica

Cada evento almacena:

* Ticket afectado
* Tipo de evento (`TicketEventType`)
* Estado anterior y nuevo (si aplica)
* Usuario que ejecutó la acción
* Metadata opcional
* Timestamp inmutable

📌 Si no hay historial, la operación no es válida.

---

### 🚨 LibreNmsAlert

Representa alertas provenientes del sistema de monitoreo **LibreNMS**.

**Rol en el sistema:**

* Almacenamiento de alertas externas
* Visualización preventiva
* Insumo para creación manual de tickets

**Características:**

* No crea tickets automáticamente
* Puede marcarse como leída o resuelta
* Conserva el payload original

📌 LibreNMS actúa como **alerta temprana**, no como generador autónomo de incidencias.

---

## 🔐 Enums del sistema

| Enum                  | Descripción                                           |
| --------------------- | ----------------------------------------------------- |
| `TicketStatus`        | Estado del ticket (OPEN, RESOLVED, CLOSED, CANCELLED) |
| `UserRole`            | Rol del usuario (ADMIN, TECNICO, INGENIERO)           |
| `ImpactLevel`         | Nivel de impacto (CRITICAL, HIGH, MEDIUM, LOW, INFO)  |
| `TicketEventType`     | Tipo de evento auditado                               |
| `TicketSource`        | Origen del ticket                                     |
| `ServiceContractName` | Catálogo de servicios contratados                     |

---

## 🧩 Diagrama ER (Mermaid — Prisma v2.0.0)

```mermaid
erDiagram
    USER {
        int id PK
        string name
        string email
        string password
        enum role
        boolean active
        datetime deactivatedAt
        datetime createdAt
        datetime updatedAt
    }

    CLIENT {
        string rfc PK
        string clientNumber
        string companyName
        string businessName
        string location
        boolean active
        datetime deactivatedAt
        datetime createdAt
        datetime updatedAt
    }

    SERVICECONTRACT {
        int id PK
        enum name
        int priorityLevel
        int slaHours
        boolean active
        datetime deactivatedAt
        string clientRfc FK
        datetime createdAt
        datetime updatedAt
    }

    TICKET {
        int id PK
        string code
        enum status
        enum source
        datetime openedAt
        datetime resolvedAt
        datetime closedAt
        datetime cancelledAt

        string clientRfc FK
        int serviceContractId FK

        enum impactLevel
        string problemDescription
        string eventLocation

        datetime createdAt
    }

    TICKETHISTORY {
        int id PK
        int ticketId FK
        enum eventType
        enum fromStatus
        enum toStatus
        int performedById FK
        datetime createdAt
    }

    LIBRENMSALERT {
        int id PK
        string alertId
        string alertName
        string severity
        string state
        string deviceHost
        string deviceIp
        boolean read
        boolean resolved
        datetime detectedAt
        datetime createdAt
        datetime updatedAt
    }

    USER ||--o{ TICKET : creates
    USER ||--o{ TICKET : closes
    USER ||--o{ TICKET : cancels
    USER ||--o{ TICKETHISTORY : performs

    CLIENT ||--o{ SERVICECONTRACT : has
    CLIENT ||--o{ TICKET : owns

    SERVICECONTRACT ||--o{ TICKET : applies

    TICKET ||--o{ TICKETHISTORY : logs
```

---

## 🔗 Relaciones y cardinalidades

| Relación                    | Tipo | Descripción                 |
| --------------------------- | ---- | --------------------------- |
| User → Ticket (createdBy)   | 1:N  | Usuario que crea tickets    |
| User → Ticket (closedBy)    | 1:N  | Usuario que cierra tickets  |
| User → Ticket (cancelledBy) | 1:N  | Usuario que cancela tickets |
| User → TicketHistory        | 1:N  | Eventos ejecutados          |
| Client → ServiceContract    | 1:N  | Contratos por cliente       |
| Client → Ticket             | 1:N  | Tickets por cliente         |
| ServiceContract → Ticket    | 1:N  | Tickets bajo un contrato    |
| Ticket → TicketHistory      | 1:N  | Auditoría completa          |

---

## 🧠 Decisiones de diseño (v2.0.0)

* ✅ Dominio cerrado y predecible
* ✅ Sin soft delete
* ✅ Auditoría append-only
* ✅ Contratos de servicio explícitos
* ✅ Integración LibreNMS desacoplada
* ✅ Enums tipados como barrera de errores
* ✅ Modelo listo para operación on-prem

---

📌 **Modelo congelado — v2.0.0**
📌 Cualquier cambio estructural pertenece a versiones futuras

---
