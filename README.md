# 🧠 Gestor de Tickets DATRA  
### Plataforma Operativa de Gestión de Incidencias y Monitoreo  

**Versión:** v2.0.0  
**Estado:** ✅ Operativa · Estable · En uso real  
**Tipo de release:** Infraestructura base para operación y despliegue on-prem  

---

## 📌 Visión general

**Gestor de Tickets DATRA** es una plataforma diseñada para la **gestión operativa real de incidencias**, orientada a entornos de telecomunicaciones, redes y servicios administrados.

El sistema está construido con foco en:

- **Trazabilidad completa**
- **Auditoría confiable**
- **Control estricto del dominio**
- **Integraciones externas reales**
- **Preparación para entornos productivos on-premise**

La versión **v2.0.0** marca el **primer release oficialmente operativo**, utilizado en producción controlada y considerado **infraestructura base del sistema**.

---

## 🎯 Objetivos del sistema

- Centralizar la gestión de incidencias operativas
- Mantener historial auditable de cada evento
- Integrar alertas de monitoreo externo (LibreNMS)
- Permitir actuación humana temprana ante fallas
- Evitar corrupción de datos por diseño
- Preparar el sistema para escalamiento y despliegue local

---

## 🏗️ Arquitectura general

### Backend

- **Node.js + TypeScript**
- **Arquitectura modular (NestJS)**
- **Prisma ORM**
- **PostgreSQL**
- API REST con contratos congelados
- Reglas de negocio centralizadas
- Dominio gobernado exclusivamente por backend

### Frontend

- **React**
- **Vite**
- **TypeScript**
- **React-Bootstrap**
- Consumo pasivo de contratos backend
- Sin lógica de negocio ni inferencia de estados

---

## 🔐 Seguridad y control de acceso

### Autenticación

- **JWT (JSON Web Token)**
- Tokens firmados y validados en backend
- Sesiones controladas desde frontend
- Manejo centralizado de expiración y errores `401`

### Autorización por roles

El sistema implementa **control de acceso basado en roles**, validado **tanto a nivel de endpoint como de reglas de dominio**.

Roles definidos en v2.0.0:

- **ADMIN**
  - Gestión de usuarios
  - Importación masiva de clientes
  - Acceso completo al sistema

- **TECNICO**
  - Gestión operativa de tickets
  - Resolución y cierre según reglas
  - Visualización de alertas y clientes

- **INGENIERO**
  - Análisis avanzado
  - Seguimiento técnico
  - Acceso extendido a información operativa

📌 El frontend **no decide permisos**, solo refleja lo autorizado por backend.

---

## 🧩 Módulos principales

### 1️⃣ Gestión de Tickets

- Creación manual
- Orígenes explícitos
- Estados controlados
- Historial inmutable
- Sin eliminaciones físicas
- Transiciones de estado estrictas

📌 Cada cambio relevante genera un evento en `TicketHistory`.

---

### 2️⃣ Integración con LibreNMS

✅ **Activa y funcional en v2.0.0**

**Rol real de LibreNMS en el sistema:**

- LibreNMS **NO crea tickets automáticamente**
- LibreNMS **genera alertas de monitoreo**
- El sistema recibe y muestra dichas alertas
- El **usuario humano decide**:
  - Crear un ticket
  - Marcar la alerta como vista
  - Resolver o escalar el evento

📌 Objetivo:
> **Actuar antes de que el cliente real reporte el problema.**

LibreNMS se integra como **sistema de alerta temprana**, no como generador autónomo de incidencias.

---

### 3️⃣ Importación masiva de clientes (CSV)

Módulo: **AdminImportClients**

Permite al rol **ADMIN**:

- Subir archivos CSV
- Crear clientes y contratos
- Procesar archivos con errores parciales

#### Principio operativo

> **Si existen filas válidas, la importación se considera exitosa.**

- Las filas inválidas no bloquean el proceso
- No existe rollback masivo por diseño
- El frontend solicita confirmación manual post-importación

---

## 🧠 Modelo de datos

📌 **Modelo congelado en v2.0.0**

Principios no negociables:

- No hay eliminaciones físicas
- Todo evento queda auditado
- Estados finales no mutan
- La base de datos es la fuente de verdad

Entidades clave:

- `User`
- `Client`
- `ServiceContract`
- `Ticket`
- `TicketHistory`

---

## 🔍 Auditoría y trazabilidad

Cada acción relevante:

- Genera un evento
- Se persiste de forma inmutable
- Puede reconstruirse cronológicamente

Esto habilita:

- Auditorías internas
- Análisis post-mortem
- KPIs confiables
- Métricas futuras sin reescritura

---

## ⚠️ Decisiones conscientes de la v2.0.0

Esta versión **NO incluye**, por diseño:

- ❌ Eliminación de entidades
- ❌ Rollback de importaciones parciales
- ❌ Reapertura de tickets cerrados
- ❌ Automatización completa desde monitoreo
- ❌ Métricas persistidas

Estas decisiones priorizan **consistencia, estabilidad y auditabilidad**.

---

## 🚀 Estado del sistema

| Componente            | Estado          |
|----------------------|-----------------|
| Backend API          | ✅ Estable      |
| Base de datos        | ✅ Congelada    |
| Seguridad JWT        | ✅ Activa       |
| Roles y permisos     | ✅ Implementado |
| Frontend             | ✅ Operativo    |
| Integración LibreNMS | ✅ Activa       |
| Importación CSV      | ✅ Funcional    |
| Auditoría            | ✅ Completa     |

---

## ☁️ Despliegue actual

El sistema se encuentra en **producción controlada en nube**:

- **Backend:** Railway
- **Frontend:** Vercel

📌 Este entorno valida:
- Operación real
- Flujos productivos
- Integraciones externas
- Preparación para despliegue local

---

## 🏢 Preparación para despliegue on-prem

La arquitectura v2.0.0 deja el sistema **listo para despliegue on-premise**, gracias a:

- Contratos backend congelados
- Base de datos estable
- Seguridad JWT desacoplada
- Infraestructura independiente del proveedor cloud

---

## 🧭 Roadmap posterior (fuera de v2.0.0)

- v2.x: mejoras de UX y reporting
- v3.0.0: métricas, dashboards y automatización
- Endurecimiento de seguridad
- Nuevas integraciones externas

---

## 🧩 Conclusión

**Gestor de Tickets DATRA v2.0.0** es un sistema:

- Pensado para operación real
- Diseñado con criterio técnico
- Construido sobre reglas claras
- Usado en producción
- Preparado para crecer sin deuda estructural

Este README describe **el estado real del sistema**, no una promesa futura.
