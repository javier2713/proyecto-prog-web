
---

# 📦 Módulo AdminImportClients

**Gestor de Tickets DATRA – v2.0.0**

Este módulo permite la **importación masiva de clientes y contratos de servicio** mediante un archivo CSV oficial, accesible únicamente para usuarios con rol **ADMIN**.

La importación **procesa correctamente los datos válidos**, persiste la información en base de datos y delega la **verificación visual final al frontend**, manteniendo el flujo robusto y tolerante a errores.

---

## 🎯 Objetivo del módulo

* Importar clientes (`Client`) y contratos de servicio (`ServiceContract`)
* Soportar múltiples contratos por cliente
* Evitar duplicados y conflictos
* No bloquear la importación completa por errores parciales
* Garantizar integridad de datos en base de datos
* Mantener una experiencia de usuario simple y confiable

---

## 🧩 Arquitectura general

```
Frontend (CSVUploadCard)
        ↓
POST /admin/import-clients
        ↓
CSV Parser (no lanza throw)
        ↓
Validator (reglas de dominio)
        ↓
Service (Prisma Transaction)
        ↓
Base de datos
```

---

## 🔐 Seguridad y acceso

* Endpoint protegido con:

  * `JwtAuthGuard`
  * `RolesGuard`
* Solo usuarios con rol:

  ```ts
  UserRole.ADMIN
  ```

---

## 📂 Backend – Estructura del módulo

```
src/admin-import-clients/
├── admin-import.controller.ts
├── admin-import-clients.service.ts
├── admin-import-clients.module.ts
├── csv/
│   ├── client-service.parser.ts
│   ├── client-service.validator.ts
│   └── client-service.types.ts
```

---

## 📥 Endpoint principal

### `POST /admin/import-clients`

**Content-Type:** `multipart/form-data`
**Campo requerido:** `file` (CSV)

---

## 📄 CSV oficial soportado

### Nombre lógico

`clients_service_contracts.csv`

### Encabezados obligatorios

```csv
clientRfc,clientNumber,companyName,businessName,location,clientActive,serviceName,priorityLevel,slaHours,serviceActive
```

### Reglas por fila

* **1 fila = 1 contrato de servicio**
* Un cliente puede repetirse si cambia `serviceName`
* `(clientRfc + serviceName)` debe ser único dentro del CSV

---

## 📘 Campos documentados

| Campo         | Tipo    | Requerido | Descripción                       |
| ------------- | ------- | --------- | --------------------------------- |
| clientRfc     | string  | ✅         | RFC del cliente (12–13 chars)     |
| clientNumber  | string  | ✅         | Número interno del cliente        |
| companyName   | string  | ❌         | Razón social                      |
| businessName  | string  | ❌         | Nombre comercial                  |
| location      | string  | ❌         | Ciudad o ubicación                |
| clientActive  | boolean | ❌         | Estado del cliente (default true) |
| serviceName   | enum    | ✅         | Enum Prisma `ServiceContractName` |
| priorityLevel | number  | ✅         | Entero ≥ 1                        |
| slaHours      | number  | ✅         | Horas SLA (> 0)                   |
| serviceActive | boolean | ❌         | Estado del contrato               |

---

## ✅ Ejemplo de CSV válido

```csv
clientRfc,clientNumber,companyName,businessName,location,clientActive,serviceName,priorityLevel,slaHours,serviceActive
ABC010203AA1,CL-000101,Empresa Uno SA,Empresa Uno,Tijuana,true,INTERNET_DEDICADO_1_GB,1,4,true
ABC010203AA1,CL-000101,Empresa Uno SA,Empresa Uno,Tijuana,true,ENLACE_PUNTO_A_PUNTO,2,8,true
BCD020304BB2,CL-000102,Servicios Norte SA,Servicios Norte,Monterrey,true,INTERNET_COMPARTIDO_500_MB,3,24,true
```

✔ Este archivo se importa correctamente
✔ Clientes y contratos se reflejan en la base de datos

---

## ⚠️ Ejemplo de CSV inválido

```csv
clientRfc,clientNumber,companyName
ABC010203AA1,CL-000101,Empresa Uno SA
```

❌ Falta columnas obligatorias
❌ Backend responde `400 Bad Request`

---

## 🧠 Parser CSV (Backend)

Archivo:
`csv/client-service.parser.ts`

### Características clave

* ❌ **Nunca lanza `throw` por fila**
* Cada fila se convierte en:

  * `data` válida **o**
  * `error` con número de fila
* Permite continuar el flujo aun con errores parciales

```ts
ParsedClientServiceRow {
  rowNumber: number;
  data: ClientServiceRow | null;
  error?: string;
}
```

---

## 🧪 Validator de dominio

Archivo:
`csv/client-service.validator.ts`

### Valida reglas de negocio:

* RFC válido
* Conflictos de `clientNumber` por RFC
* Duplicados `(clientRfc + serviceName)`
* Enum `ServiceContractName`
* `priorityLevel >= 1`
* `slaHours > 0`

✔ Solo filas válidas pasan al servicio
❌ Errores se reportan pero **no bloquean el proceso**

---

## 💾 Servicio de persistencia

Archivo:
`admin-import-clients.service.ts`

### Comportamiento

* Agrupa filas por `clientRfc`
* Ejecuta una **transacción Prisma**
* `upsert` de cliente
* `create` o `update` de contratos
* Contadores internos para métricas

---

## 📤 Respuesta del backend (estado actual)

### En v2.0.0:

* El backend **siempre procesa los datos válidos**
* La respuesta HTTP puede ser:

  * `200` → importación enviada
  * `400` → CSV vacío o mal formado

> ⚠️ El `summary` y el detalle de errores **no se utilizan activamente en frontend en esta versión**

---

## 🎨 Frontend – Integración actual

### Componente activo

`CSVUploadCard.tsx`

### Comportamiento UX definido

| Escenario                            | Mensaje                               |
| ------------------------------------ | ------------------------------------- |
| CSV válido o parcialmente válido     | ✅ “Importación enviada correctamente” |
| CSV vacío / columnas faltantes (400) | ❌ Error visible                       |
| Importación enviada                  | 👀 Usuario confirma manualmente       |

---

## 🧾 Decisión de diseño (v2.0.0)

> **No se muestra resumen automático en UI**

Motivos:

* Evitar inconsistencias entre parser / validator / summary
* La importación ya se refleja correctamente en la lista de clientes
* El usuario valida visualmente los resultados reales

🔒 El sistema **no miente**
🔒 No se bloquean datos válidos
🔒 No se rompe el flujo por errores parciales

---

## ✅ Estado final del módulo

* ✔ Backend funcional y estable
* ✔ Importación comprobada en DB
* ✔ Frontend alineado al comportamiento real
* ✔ Errores críticos visibles
* ✔ Flujo cerrado para v2.0.0

---
