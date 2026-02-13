
---

# 🎫 Gestor de Tickets DATRA v2.0.0

⚠️ Este proyecto opera exclusivamente bajo dominio v2.0.0.
Cualquier referencia a flujos, estados o modelos de v1.x es obsoleta.

---

## 🏢 Sistema de Gestión Operativa de Incidentes

**Plataforma interna para operación, trazabilidad y control técnico**

Gestor de Tickets DATRA es una solución diseñada para la **gestión estructurada de incidentes técnicos en entornos de telecomunicaciones**, enfocada en:

* Control del ciclo de vida operativo
* Trazabilidad completa
* Auditoría basada en eventos
* Integración con monitoreo externo
* Preparación para operación controlada en infraestructura interna

**Versión:** 2.0.0
**Estado:** Arquitectura cerrada — lista para operación controlada
**Dominio:** Congelado

---

## 🎯 Propósito del Sistema

El sistema fue diseñado para resolver un problema operativo real:

* Centralizar incidentes técnicos dispersos
* Evitar pérdida de trazabilidad
* Registrar acciones humanas con responsabilidad explícita
* Separar monitoreo automático de operación humana
* Garantizar consistencia de datos sin eliminación física
* Preparar la base para auditoría y métricas confiables

---

## 🧠 Enfoque Arquitectónico

### Backend — Autoridad del Dominio

* Node.js + TypeScript
* NestJS modular
* Prisma ORM
* PostgreSQL
* Arquitectura orientada a eventos internos
* Modelo congelado en v2.0.0

Principios:

* Estados finitos y explícitos
* Sin eliminaciones físicas
* Historial append-only
* Contratos HTTP versionados
* Backend como árbitro absoluto

Ciclo de vida oficial:

```
OPEN → RESOLVED → CLOSED  
OPEN → CANCELLED  
RESOLVED → CANCELLED
```

No existe:

* Reapertura
* Estados intermedios
* Eliminación
* Mutaciones implícitas

---

### Frontend — Consumidor Pasivo

* React + TypeScript
* Vite
* Arquitectura por capas funcionales
* API Layer desacoplada
* Guards visuales (no reglas de dominio)

El frontend:

* No infiere estados
* No recalcula lógica crítica
* No replica reglas
* Consume contratos 1:1 del backend

---

## 🏗️ Modelo de Dominio (Resumen)

Entidades centrales:

* User (sin eliminación física)
* Client (RFC como identidad inmutable)
* ServiceContract (dependiente del cliente)
* Ticket (aggregate root)
* TicketHistory (fuente única de verdad)

Toda auditoría y métrica se deriva de:

* Ticket
* TicketHistory

No existen tablas de métricas persistidas.

---

## 🔐 Seguridad Implementada

* Autenticación JWT
* Roles: ADMIN, TECNICO, INGENIERO
* Guards en controller
* Validaciones de dominio en service
* HTTPS en entorno cloud
* Sin exposición de trazas internas

---

## 🔌 Integración con Monitoreo (LibreNMS)

* Integración mediante endpoint dedicado
* Eventos importados como:
  `IMPORTED_FROM_LIBRENMS`
* Alert clear NO resuelve tickets automáticamente
* Separación explícita entre monitoreo y operación humana

---

## 📦 Infraestructura

### Entorno Cloud (Prueba Técnica)

Frontend desplegable en plataforma CDN
Backend desplegable en contenedor Node.js
Base de datos PostgreSQL

Este entorno valida:

* Integridad del dominio
* Contratos congelados
* Separación frontend/backend
* Preparación para migración

---

### Preparación On-Premise

El sistema fue diseñado para:

* Ejecutarse en servidor interno
* Usar PostgreSQL local
* Operar en red privada
* Empaquetar frontend como cliente de escritorio

El despliegue on-premise forma parte de la fase de implementación operativa.

---

## 📊 Alcance Real de Implementación

La versión v2.0.0 cubre:

* Diseño arquitectónico completo
* Implementación del backend de dominio
* Implementación del frontend operativo
* Integración con monitoreo
* Validación de modelo congelado
* Preparación para operación controlada

---

## ⏳ Fase Operativa Inicial (Según Presentación)

Incluye:

* Preparación de servidor interno
* Configuración de entorno backend
* Gestión de procesos
* Empaquetado del frontend
* Instalación en centro de soporte
* Monitoreo del primer mes
* Corrección de errores críticos
* Cierre formal de fase de implementación

No incluye:

* Soporte indefinido
* Desarrollo continuo sin planificación
* Nuevas funcionalidades fuera de versión

---

## 👤 Responsabilidad Técnica Asumida

Durante la implementación v2.0.0 se cubrieron los siguientes roles:

* Arquitectura de software
* Diseño de modelo de datos
* Backend engineer (dominio operativo)
* Frontend architecture
* Seguridad aplicativa
* Integraciones técnicas
* DevOps / release
* Soporte técnico nivel 3 durante implementación

Cobertura asumida de forma individual durante el desarrollo y cierre arquitectónico.

---

## 📁 Estructura del Proyecto

```
GestorTicketsDatra/
├── Docs/
├── front-gestor-tickets-datra/
├── gestor-tickets-datra/
└── Documentación técnica v2.0.0
```

La documentación incluye:

* Modelo de datos congelado
* Arquitectura backend
* Arquitectura frontend
* Breaking changes
* Decisiones técnicas y riesgos aceptados

---

## 🧩 Filosofía del Sistema

Este sistema:

* Prioriza consistencia sobre comodidad
* Prefiere errores tempranos a corrupción silenciosa
* No depende de estados visuales
* No usa soft-delete
* No tiene lógica duplicada entre capas
* Está diseñado para auditoría real

---

## 📌 Estado de Versión

```
Versión: 2.0.0
Dominio: Congelado
Contrato HTTP: Cerrado
Modelo Prisma: Estable
Preparado para: Operación controlada
Siguiente evolución: v3.x sin ruptura estructural
```

---

## 🏁 Conclusión

Gestor de Tickets DATRA v2.0.0 no es un prototipo ni un experimento académico.

Es:

* Un backend de dominio operativo cerrado
* Un frontend alineado 1:1 a contratos
* Un modelo auditable
* Una arquitectura preparada para operación real
* Una base sólida para evolución futura sin reescritura

La versión actual representa un **cierre arquitectónico formal**, lista para fase operativa controlada.

---
