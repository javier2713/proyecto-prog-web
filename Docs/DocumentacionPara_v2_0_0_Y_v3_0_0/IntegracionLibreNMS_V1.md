# 📄 Contrato Oficial de Integración

## LibreNMS → Gestor de Tickets DATRA

**Versión:** 1.0

**Estado:** Activo / Producción controlada

**Fecha:** Enero 2026

---

## 1. Propósito del Documento

Este documento define el **contrato técnico y de dominio** para la integración entre **LibreNMS** y el **Gestor de Tickets DATRA**.

Su objetivo es permitir que el equipo responsable de LibreNMS implemente y pruebe la integración **sin necesidad de conocer la lógica interna del sistema de tickets**, garantizando:

* Desacoplamiento
* Idempotencia
* Auditoría completa
* Escalabilidad futura (SLA, contratos reales)

Este documento debe considerarse **fuente de verdad** para cualquier implementación LibreNMS → DATRA.

---

## 2. Filosofía de la Integración

| Componente     | Rol                                    |
| -------------- | -------------------------------------- |
| LibreNMS       | **Sensor** (notifica hechos)           |
| Backend DATRA  | **Cerebro** (decide, persiste, audita) |
| Ticket         | **Entidad soberana**                   |
| Usuario humano | **Autoridad final**                    |
| Historial      | **Verdad única y auditable**           |

LibreNMS **no crea tickets manuales**, **no cierra tickets**, **no gestiona estados**.

---

## 3. Seguridad

### Autenticación

Todos los endpoints requieren el header:

```
x-librenms-token: <LIBRENMS_TOKEN>
```

* El token se valida mediante `LibreNmsGuard`
* Si el token es inválido → `401 Unauthorized`
* Ningún usuario humano puede acceder a estos endpoints

---

## 4. Endpoint: Alerta Activa

### URL

```
POST /integrations/librenms/alert
```

### Uso

Notifica al sistema que **una alerta está activa (firing)**.

### Comportamiento esperado

* El sistema crea un **ticket técnico automático**
* La operación es **idempotente**
* No se requiere confirmación posterior

---

### Payload esperado

```json
{
  "alert_id": "string",
  "alert_name": "string",
  "alert_severity": "critical | high | medium | low | info",
  "alert_state": "firing",
  "device": {
    "hostname": "string",
    "ip": "string",
    "location": "string (opcional)"
  },
  "service": {
    "client_rfc": "string",
    "service_contract_name": "string"
  },
  "timestamps": {
    "detected_at": "ISO-8601"
  },
  "raw_payload": { }
}
```

---

## 5. Reglas de Dominio (Backend)

### 5.1 Idempotencia

Un ticket se considera único por:

```
code = NMS-{alert_id}
source = LIBRENMS
```

Si el ticket ya existe:

* Se ignora la petición
* LibreNMS puede reenviar sin riesgo

---

### 5.2 Cliente y Contrato (Estado Actual)

Para la fase actual:

* Se utiliza un **cliente técnico**:

```
clientRfc = "NMS"
```

* Se asigna un **contrato técnico activo** del cliente NMS
* Este contrato:

  * Es provisional
  * No representa un SLA real
  * No impacta clientes finales

⚠️ LibreNMS **NO debe asumir** que el contrato represente una falla real del servicio.

---

### 5.3 Creación del Ticket

El backend crea un ticket con las siguientes características:

| Campo       | Valor                   |
| ----------- | ----------------------- |
| status      | OPEN                    |
| source      | LIBRENMS                |
| createdById | null                    |
| requestedBy | "LibreNMS"              |
| impactLevel | Mapeado desde severidad |
| openedAt    | detected_at             |

El ticket:

* No es manual
* Sí es gestionable por usuarios humanos

---

## 6. Historial y Auditoría

Cada alerta activa genera un evento:

```
TicketEventType.IMPORTED_FROM_LIBRENMS
```

Metadata registrada:

* Datos de alerta
* Dispositivo
* Severidad
* Timestamp
* Payload crudo

Esto garantiza:

* Trazabilidad
* Evidencia
* Debug
* Auditoría completa

---

## 7. Endpoint: Alerta Recuperada

### URL

```
POST /integrations/librenms/alert/clear
```

### Uso

Notifica que una alerta dejó de estar activa.

### Comportamiento esperado

* El sistema **NO cierra el ticket**
* **NO cambia el estado**
* Solo registra historial `UPDATED`

El cierre del ticket es **decisión humana**.

---

## 8. Backend → Frontend

El frontend:

* Consume tickets normalmente
* Distingue tickets `source = LIBRENMS`
* No conoce ni depende de LibreNMS

Los usuarios pueden:

* Analizar
* Documentar
* Cambiar estado
* Resolver
* Cerrar

---

## 9. Consideraciones Importantes para LibreNMS

✔ Puede reenviar alertas sin riesgo
✔ No debe asumir cierre automático
✔ No debe inferir SLA
✔ No depende de UI
✔ Integración 100% backend

---

## 10. Estado del Contrato

✔ Activo
✔ Estable
✔ Escalable
✔ Preparado para contratos reales y SLA futuros

---

**Este documento define el contrato oficial de integración LibreNMS → DATRA.**

Cualquier cambio deberá versionarse y comunicarse a ambos equipos.
