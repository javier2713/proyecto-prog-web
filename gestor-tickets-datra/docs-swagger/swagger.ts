/**
 * ================================================================
 * DOCUMENTACIÓN SWAGGER CENTRALIZADA - GESTOR DE TICKETS DATRA
 * ================================================================
 *
 * Este archivo contiene la configuración completa de OpenAPI 3.0.0
 * incluyendo:
 * - Configuración de DocumentBuilder
 * - Todos los esquemas (Schemas) documentados
 * - Todas las respuestas estándar
 * - Documentación de cada endpoint con ejemplos
 * - Constantes y enumeraciones
 * - Mapeos de DTOs
 *
 * Versión: 2.0.0
 * Última actualización: 12-Feb-2026
 * ================================================================
 */

import { DocumentBuilder } from '@nestjs/swagger';

// ================================================================
// PARTE 1: CONFIGURACIÓN DE SWAGGER
// ================================================================

export const swaggerConfig = new DocumentBuilder()
  .setTitle('Gestor de Tickets Datra API')
  .setDescription(
    'Sistema Empresarial de Gestión de Incidentes para Operaciones de Telecomunicaciones. ' +
      'OpenAPI 3.0.0 | Documentación Oficial | Endpoints: 32 | Módulos: 8',
  )
  .setVersion('2.0.0')
  .setContact(
    'Tech Support - Datra',
    'https://datra.com',
    'tech-support@datra.com',
  )
  .setLicense(
    'UNLICENSED - Propiedad Intelectual de Datra',
    'https://datra.com/legal',
  )
  // ================================================================
  // SERVIDORES
  // ================================================================
  .addServer('http://localhost:3000', 'Desarrollo Local')
  .addServer('https://api-staging.railway.app', 'Staging (Railway)')
  .addServer('https://api.datra.local', 'Producción On-Premise')

  // ================================================================
  // ESQUEMAS DE AUTENTICACIÓN
  // ================================================================
  .addBearerAuth(
    {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description:
        'Token JWT obtenido en POST /auth/login. ' +
        'Válido por 24 horas. ' +
        'Formato: Authorization: Bearer <jwt_token>',
    },
    'bearerAuth',
  )
  .addApiKey(
    {
      type: 'apiKey',
      in: 'header',
      name: 'x-librenms-token',
      description:
        'Token compartido para integración backend-to-backend con LibreNMS. ' +
        'Solo para endpoints /integrations/librenms/* con guardia LibreNMS. ' +
        'NO usar en frontend.',
    },
    'x-librenms-token',
  )

  // ================================================================
  // TAGS / CATEGORÍAS (8 MÓDULOS)
  // ================================================================
  .addTag(
    'Auth',
    'Autenticación y generación de tokens JWT. ' +
      'Única ruta pública del sistema. Retorna access_token válido 24 horas.',
  )
  .addTag(
    'Users',
    'Gestión de usuarios del sistema. ' +
      'CRUD completo con soft-delete (desactivación). ' +
      'Acceso: ADMIN única excepción en GET /users/{id}.',
  )
  .addTag(
    'Clients',
    'Gestión de clientes (empresas/proveedores). ' +
      'RFC único (12-13 caracteres). Soft-delete. ' +
      'Acceso: ADMIN + INGENIERO + TECNICO (lectura).',
  )
  .addTag(
    'Service Contracts',
    'Contratos de servicio y SLA. ' +
      'Define nivel (GOLD/SILVER/BRONZE), prioridad, horas SLA. ' +
      'Requerido para crear tickets.',
  )
  .addTag(
    'Tickets',
    'Gestión de incidentes/solicitudes. ' +
      'Ciclo de vida: OPEN → RESOLVED → CLOSED (o CANCELLED). ' +
      'Núcleo del sistema con auditoría 100% inmutable.',
  )
  .addTag(
    'Ticket History',
    'Auditoría APPEND-ONLY (inmutable) de cambios en tickets. ' +
      'Registro histórico completo con metadata. ' +
      'Lectura únicamente (READ-ONLY).',
  )
  .addTag(
    'Admin Import',
    'Importación masiva de clientes y contratos vía CSV. ' +
      'Tolerante a fallos: procesa válidos, continúa en errores. ' +
      'Acceso: ADMIN exclusivamente.',
  )
  .addTag(
    'LibreNMS Integration',
    'Integración con sistema de monitoreo LibreNMS. ' +
      'Recepción de alertas, gestión de estado, notificación de resolución. ' +
      'Autenticación separada (x-librenms-token).',
  )
  .build();

// ================================================================
// PARTE 2: ENUMERACIONES Y CONSTANTES
// ================================================================

/**
 * Roles de usuario en el sistema
 */
export enum UserRole {
  ADMIN = 'ADMIN',
  INGENIERO = 'INGENIERO',
  TECNICO = 'TECNICO',
}

/**
 * Descripción de cada rol
 */
export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  [UserRole.ADMIN]:
    'Acceso completo. Gestión de usuarios, importación, auditoría, cierre de tickets.',
  [UserRole.INGENIERO]:
    'Gestión de tickets avanzada, análisis, reportes, cierre de tickets, actualización de clientes.',
  [UserRole.TECNICO]:
    'Gestión operativa de tickets, actualizaciones básicas, creación de tickets.',
};

/**
 * Niveles de impacto (severidad) del ticket
 */
export enum ImpactLevel {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  INFO = 'INFO',
}

/**
 * Mapeo de ImpactLevel a horas de SLA
 */
export const IMPACT_LEVEL_TO_SLA_HOURS: Record<ImpactLevel, number> = {
  [ImpactLevel.CRITICAL]: 1,
  [ImpactLevel.HIGH]: 4,
  [ImpactLevel.MEDIUM]: 8,
  [ImpactLevel.LOW]: 12,
  [ImpactLevel.INFO]: 24,
};

/**
 * Descripción de cada nivel de impacto
 */
export const IMPACT_LEVEL_DESCRIPTIONS: Record<ImpactLevel, string> = {
  [ImpactLevel.CRITICAL]: 'Servicio completamente caído. SLA: 1 hora.',
  [ImpactLevel.HIGH]:
    'Servicio degradado, múltiples clientes afectados. SLA: 4 horas.',
  [ImpactLevel.MEDIUM]: 'Servicio parcialmente afectado. SLA: 8 horas.',
  [ImpactLevel.LOW]: 'Afectación mínima o única. SLA: 12 horas.',
  [ImpactLevel.INFO]: 'Informativo o requerimiento. SLA: 24 horas.',
};

/**
 * Estados del ticket
 */
export enum TicketStatus {
  OPEN = 'OPEN',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

/**
 * Transiciones permitidas entre estados
 */
export const TICKET_STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  [TicketStatus.OPEN]: [TicketStatus.RESOLVED, TicketStatus.CANCELLED],
  [TicketStatus.RESOLVED]: [TicketStatus.CLOSED],
  [TicketStatus.CLOSED]: [],
  [TicketStatus.CANCELLED]: [],
};

/**
 * Descripción de cada estado del ticket
 */
export const TICKET_STATUS_DESCRIPTIONS: Record<TicketStatus, string> = {
  [TicketStatus.OPEN]: 'Ticket abierto y activo. Requiere resolución.',
  [TicketStatus.RESOLVED]:
    'Solución implementada. Esperando confirmación/cierre del cliente.',
  [TicketStatus.CLOSED]:
    'Ticket cerrado. No admite cambios. Fin del ciclo de vida.',
  [TicketStatus.CANCELLED]:
    'Ticket cancelado (falsa alerta, cambio de requisitos). No admite cambios.',
};

/**
 * Tipos de eventos en el historial del ticket
 */
export enum TicketEventType {
  CREATED = 'CREATED',
  UPDATED = 'UPDATED',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

/**
 * Tipos de contratos de servicio
 */
export enum ServiceContractName {
  GOLD = 'GOLD',
  SILVER = 'SILVER',
  BRONZE = 'BRONZE',
}

/**
 * Descripciones de niveles de contrato
 */
export const CONTRACT_NAME_DESCRIPTIONS: Record<ServiceContractName, string> = {
  [ServiceContractName.GOLD]:
    'Premium: Soporte 24/7, SLA crítico 1h, respuesta inmediata.',
  [ServiceContractName.SILVER]:
    'Estándar: Soporte horario, SLA escalado, respuesta 2-4h.',
  [ServiceContractName.BRONZE]:
    'Básico: Soporte limitado, SLA largo, respuesta 8h+.',
};

/**
 * Severidades de LibreNMS
 */
export enum LibreNmsSeverity {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
  INFO = 'info',
}

/**
 * Mapeo de severidad LibreNMS a impactLevel de Ticket
 */
export const LIBRENMS_SEVERITY_MAP: Record<LibreNmsSeverity, ImpactLevel> = {
  [LibreNmsSeverity.CRITICAL]: ImpactLevel.CRITICAL,
  [LibreNmsSeverity.HIGH]: ImpactLevel.HIGH,
  [LibreNmsSeverity.MEDIUM]: ImpactLevel.MEDIUM,
  [LibreNmsSeverity.LOW]: ImpactLevel.LOW,
  [LibreNmsSeverity.INFO]: ImpactLevel.INFO,
};

// ================================================================
// PARTE 3: TIPOS Y INTERFACES PARA RESPUESTAS
// ================================================================

/**
 * Envoltorio genérico de respuesta exitosa
 */
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  timestamp: string;
}

/**
 * Envoltorio genérico de respuesta de error
 */
export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    timestamp: string;
    details?: Record<string, unknown>;
  };
}

/**
 * Respuesta con metadata de paginación
 */
export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  pagination: {
    total: number;
    skip: number;
    take: number;
    hasMore: boolean;
  };
}

// ================================================================
// PARTE 4: ESQUEMAS (SCHEMAS) - DOCUMENTACIÓN DE DTO
// ================================================================

/**
 * ================================================================
 * SCHEMA: LoginRequestDto
 * ================================================================
 * Credenciales para autenticación
 *
 * POST /auth/login
 */
export const LOGIN_REQUEST_SCHEMA = {
  type: 'object',
  title: 'LoginRequest',
  description: 'Credenciales de autenticación',
  properties: {
    email: {
      type: 'string',
      format: 'email',
      description: 'Email del usuario (ej: admin@datra.com)',
      example: 'admin@datra.com',
    },
    password: {
      type: 'string',
      format: 'password',
      description: 'Contraseña (mín. 6 caracteres)',
      example: 'SecurePassword123',
      minLength: 6,
    },
  },
  required: ['email', 'password'],
};

/**
 * ================================================================
 * SCHEMA: LoginResponseDto
 * ================================================================
 * Respuesta exitosa de autenticación
 *
 * 200 OK response from POST /auth/login
 */
export const LOGIN_RESPONSE_SCHEMA = {
  type: 'object',
  title: 'LoginResponse',
  description: 'Respuesta de autenticación con token JWT',
  properties: {
    message: {
      type: 'string',
      description: 'Mensaje de confirmación',
      example: 'Login successful',
    },
    access_token: {
      type: 'string',
      description: 'Token JWT válido por 24 horas',
      example:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwibmFtZSI6IkFkbWluIiwiaWF0IjoxNjc2OTQ1NjAwfQ.sig',
    },
    expires_in: {
      type: 'string',
      description: 'Duración del token (ej: 24h)',
      example: '24h',
    },
    user: {
      type: 'object',
      description: 'Datos del usuario autenticado',
      properties: {
        id: { type: 'number', example: 1 },
        name: { type: 'string', example: 'Carlos Admin' },
        email: { type: 'string', example: 'admin@datra.com' },
        role: {
          type: 'string',
          enum: ['ADMIN', 'INGENIERO', 'TECNICO'],
          example: 'ADMIN',
        },
      },
    },
  },
  required: ['message', 'access_token', 'expires_in', 'user'],
};

/**
 * ================================================================
 * SCHEMA: CreateUserDto
 * ================================================================
 * Datos para crear un nuevo usuario
 *
 * POST /users
 */
export const CREATE_USER_SCHEMA = {
  type: 'object',
  title: 'CreateUserRequest',
  description: 'Datos para crear un nuevo usuario (ADMIN)',
  properties: {
    name: {
      type: 'string',
      description: 'Nombre completo del usuario',
      example: 'Juan Pérez López',
    },
    email: {
      type: 'string',
      format: 'email',
      description: 'Email único del usuario',
      example: 'juan.perez@datra.com',
    },
    password: {
      type: 'string',
      format: 'password',
      description: 'Contraseña (mín. 6 caracteres)',
      example: 'MySecurePass123',
      minLength: 6,
    },
    role: {
      type: 'string',
      enum: ['ADMIN', 'INGENIERO', 'TECNICO'],
      description: 'Rol del usuario (default: TECNICO)',
      example: 'INGENIERO',
    },
  },
  required: ['name', 'email', 'password'],
};

/**
 * ================================================================
 * SCHEMA: AdminUpdateUserDto
 * ================================================================
 * Actualización de usuario por ADMIN
 *
 * PATCH /users/{id}
 */
export const ADMIN_UPDATE_USER_SCHEMA = {
  type: 'object',
  title: 'AdminUpdateUserRequest',
  description: 'Datos para actualizar un usuario (ADMIN)',
  properties: {
    name: {
      type: 'string',
      description: 'Nombre del usuario (opcional)',
      example: 'Juan Carlos Pérez López',
    },
    email: {
      type: 'string',
      format: 'email',
      description: 'Email del usuario (opcional, debe ser único)',
      example: 'juancarlos.perez@datra.com',
    },
    role: {
      type: 'string',
      enum: ['ADMIN', 'INGENIERO', 'TECNICO'],
      description: 'Rol del usuario (opcional)',
      example: 'ADMINISTRADOR',
    },
    active: {
      type: 'boolean',
      description: 'Activar o desactivar usuario (soft-delete)',
      example: true,
    },
  },
};

/**
 * ================================================================
 * SCHEMA: UpdateSelfUserDto
 * ================================================================
 * Actualización de perfil propio
 *
 * PATCH /users/me
 */
export const UPDATE_SELF_USER_SCHEMA = {
  type: 'object',
  title: 'UpdateSelfUserRequest',
  description: 'Datos para actualizar perfil propio',
  properties: {
    name: {
      type: 'string',
      description: 'Nuevo nombre',
      example: 'Mi Nuevo Nombre',
    },
    password: {
      type: 'string',
      format: 'password',
      description: 'Nueva contraseña (mín. 6 caracteres)',
      example: 'NewSecurePass456',
      minLength: 6,
    },
  },
};

/**
 * ================================================================
 * SCHEMA: User (Response)
 * ================================================================
 * Objeto de usuario retornado en respuestas
 */
export const USER_SCHEMA = {
  type: 'object',
  title: 'User',
  description: 'Datos de usuario en el sistema',
  properties: {
    id: {
      type: 'number',
      description: 'ID único del usuario',
      example: 1,
    },
    name: {
      type: 'string',
      description: 'Nombre completo',
      example: 'Carlos Armenta',
    },
    email: {
      type: 'string',
      format: 'email',
      description: 'Email único',
      example: 'carlos@datra.com',
    },
    role: {
      type: 'string',
      enum: ['ADMIN', 'INGENIERO', 'TECNICO'],
      description: 'Rol del usuario',
      example: 'ADMIN',
    },
    active: {
      type: 'boolean',
      description: 'Estado del usuario (soft-deleted si false)',
      example: true,
    },
    createdAt: {
      type: 'string',
      format: 'date-time',
      description: 'Fecha de creación',
      example: '2026-02-01T10:00:00.000Z',
    },
    updatedAt: {
      type: 'string',
      format: 'date-time',
      description: 'Fecha de última actualización',
      example: '2026-02-12T15:30:00.000Z',
    },
  },
};

/**
 * ================================================================
 * SCHEMA: CreateClientDto
 * ================================================================
 * Datos para crear cliente
 *
 * POST /clients
 */
export const CREATE_CLIENT_SCHEMA = {
  type: 'object',
  title: 'CreateClientRequest',
  description: 'Datos para crear un nuevo cliente',
  properties: {
    rfc: {
      type: 'string',
      description: 'RFC único del cliente (12-13 caracteres)',
      example: 'ABC123456XYZ',
      minLength: 12,
      maxLength: 13,
    },
    clientNumber: {
      type: 'string',
      description: 'Número de cliente único',
      example: 'CLI-2026-0001',
    },
    companyName: {
      type: 'string',
      description: 'Nombre de la empresa (opcional)',
      example: 'Empresa ABC S.A. de C.V.',
    },
    businessName: {
      type: 'string',
      description: 'Razón social (opcional)',
      example: 'ABC Servicios Empresariales',
    },
    location: {
      type: 'string',
      description: 'Ubicación/ciudad (opcional)',
      example: 'Mexico City, CDMX',
    },
  },
  required: ['rfc', 'clientNumber'],
};

/**
 * ================================================================
 * SCHEMA: UpdateClientDto
 * ================================================================
 * Datos para actualizar cliente
 *
 * PATCH /clients/{rfc}
 */
export const UPDATE_CLIENT_SCHEMA = {
  type: 'object',
  title: 'UpdateClientRequest',
  description: 'Datos para actualizar un cliente (todos opcionales)',
  properties: {
    companyName: {
      type: 'string',
      description: 'Nombre de la empresa',
      example: 'Empresa ABC Actualizada',
    },
    businessName: {
      type: 'string',
      description: 'Razón social',
      example: 'ABC Servicios Empresariales Ltda.',
    },
    location: {
      type: 'string',
      description: 'Ubicación',
      example: 'Monterrey, Nuevo León',
    },
  },
};

/**
 * ================================================================
 * SCHEMA: Client (Response)
 * ================================================================
 * Objeto cliente retornado
 */
export const CLIENT_SCHEMA = {
  type: 'object',
  title: 'Client',
  description: 'Datos de cliente en el sistema',
  properties: {
    rfc: {
      type: 'string',
      description: 'RFC único del cliente',
      example: 'ABC123456XYZ',
    },
    clientNumber: {
      type: 'string',
      description: 'Número de cliente',
      example: 'CLI-2026-0001',
    },
    companyName: {
      type: 'string',
      description: 'Nombre de la empresa',
      example: 'Empresa ABC S.A.',
    },
    businessName: {
      type: 'string',
      description: 'Razón social',
      example: 'ABC Servicios Empresariales',
    },
    location: {
      type: 'string',
      description: 'Ubicación',
      example: 'Mexico City, CDMX',
    },
    active: {
      type: 'boolean',
      description: 'Estado activo (false = desactivado)',
      example: true,
    },
    createdAt: {
      type: 'string',
      format: 'date-time',
      description: 'Fecha de creación',
      example: '2026-01-15T08:00:00.000Z',
    },
    updatedAt: {
      type: 'string',
      format: 'date-time',
      description: 'Fecha de última actualización',
      example: '2026-02-12T09:45:00.000Z',
    },
  },
};

/**
 * ================================================================
 * SCHEMA: CreateServiceContractDto
 * ================================================================
 * Datos para crear contrato de servicio
 *
 * POST /service-contracts
 */
export const CREATE_SERVICE_CONTRACT_SCHEMA = {
  type: 'object',
  title: 'CreateServiceContractRequest',
  description: 'Datos para crear contrato de servicio',
  properties: {
    clientRfc: {
      type: 'string',
      description: 'RFC del cliente (12-13 caracteres)',
      example: 'ABC123456XYZ',
    },
    name: {
      type: 'string',
      enum: ['GOLD', 'SILVER', 'BRONZE'],
      description: 'Nombre/nivel del contrato',
      example: 'GOLD',
    },
    priorityLevel: {
      type: 'number',
      description: 'Nivel de prioridad (1=más alta)',
      example: 1,
      minimum: 1,
    },
    slaHours: {
      type: 'number',
      description: 'Horas de SLA para este contrato',
      example: 4,
      minimum: 1,
    },
  },
  required: ['clientRfc', 'name', 'priorityLevel', 'slaHours'],
};

/**
 * ================================================================
 * SCHEMA: UpdateServiceContractDto
 * ================================================================
 * Actualización de contrato de servicio
 *
 * PATCH /service-contracts/{id}
 */
export const UPDATE_SERVICE_CONTRACT_SCHEMA = {
  type: 'object',
  title: 'UpdateServiceContractRequest',
  description: 'Datos para actualizar contrato (todos opcionales)',
  properties: {
    priorityLevel: {
      type: 'number',
      description: 'Nuevo nivel de prioridad',
      example: 2,
    },
    slaHours: {
      type: 'number',
      description: 'Nuevas horas de SLA',
      example: 8,
    },
  },
};

/**
 * ================================================================
 * SCHEMA: ServiceContract (Response)
 * ================================================================
 * Objeto contrato de servicio
 */
export const SERVICE_CONTRACT_SCHEMA = {
  type: 'object',
  title: 'ServiceContract',
  description: 'Contrato de servicio con SLA y prioridad',
  properties: {
    id: {
      type: 'number',
      description: 'ID único del contrato',
      example: 42,
    },
    clientRfc: {
      type: 'string',
      description: 'RFC del cliente asociado',
      example: 'ABC123456XYZ',
    },
    name: {
      type: 'string',
      enum: ['GOLD', 'SILVER', 'BRONZE'],
      description: 'Nivel del contrato',
      example: 'GOLD',
    },
    priorityLevel: {
      type: 'number',
      description: 'Nivel de prioridad',
      example: 1,
    },
    slaHours: {
      type: 'number',
      description: 'Horas de SLA',
      example: 4,
    },
    active: {
      type: 'boolean',
      description: 'Estado activo',
      example: true,
    },
    createdAt: {
      type: 'string',
      format: 'date-time',
      example: '2026-01-20T12:00:00.000Z',
    },
    updatedAt: {
      type: 'string',
      format: 'date-time',
      example: '2026-02-12T14:30:00.000Z',
    },
  },
};

/**
 * ================================================================
 * SCHEMA: CreateTicketDto
 * ================================================================
 * Datos para crear ticket/incidente
 *
 * POST /tickets
 */
export const CREATE_TICKET_SCHEMA = {
  type: 'object',
  title: 'CreateTicketRequest',
  description: 'Datos para crear un nuevo ticket de incidente',
  properties: {
    clientRfc: {
      type: 'string',
      description: 'RFC del cliente afectado',
      example: 'ABC123456XYZ',
    },
    serviceContractId: {
      type: 'number',
      description: 'ID del contrato de servicio',
      example: 42,
    },
    requestedBy: {
      type: 'string',
      description: 'Nombre del solicitante (opcional)',
      example: 'Miguel Rodríguez',
    },
    contactInfo: {
      type: 'string',
      description: 'Teléfono/email de contacto (opcional)',
      example: '55-1234-5678',
    },
    impactLevel: {
      type: 'string',
      enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'],
      description: 'Nivel de impacto/severidad',
      example: 'CRITICAL',
    },
    problemDescription: {
      type: 'string',
      description: 'Descripción detallada del problema',
      example: 'Servicio de internet completamente caído',
    },
    eventLocation: {
      type: 'string',
      description: 'Ubicación del evento (opcional)',
      example: 'Data Center Piso 3, Servidor 42',
    },
    estimatedStart: {
      type: 'string',
      format: 'date-time',
      description: 'Fecha/hora aproximada de inicio (opcional)',
      example: '2026-02-12T09:30:00.000Z',
    },
    initialFindings: {
      type: 'string',
      description: 'Hallazgos iniciales de diagnóstico (opcional)',
      example: 'Latencia elevada en enlace principal',
    },
    probableRootCause: {
      type: 'string',
      description: 'Posible causa raíz (opcional)',
      example: 'Fallo de router principal',
    },
    actionsTaken: {
      type: 'string',
      description: 'Acciones tomadas hasta ahora (opcional)',
      example: 'Reinicio de router',
    },
    additionalNotes: {
      type: 'string',
      description: 'Notas adicionales (opcional)',
      example: 'Customer notified via phone',
    },
    correctiveAction: {
      type: 'boolean',
      description: 'Es una acción correctiva (opcional)',
      example: false,
    },
  },
  required: [
    'clientRfc',
    'serviceContractId',
    'impactLevel',
    'problemDescription',
  ],
};

/**
 * ================================================================
 * SCHEMA: UpdateTicketDto
 * ================================================================
 * Actualización de ticket (todos campos opcionales)
 *
 * PATCH /tickets/{id}
 */
export const UPDATE_TICKET_SCHEMA = {
  type: 'object',
  title: 'UpdateTicketRequest',
  description: 'Actualizar campos del ticket (todos opcionales)',
  properties: {
    problemDescription: {
      type: 'string',
      example: 'Servicio con latencia crítica en enlace secundario',
    },
    initialFindings: {
      type: 'string',
      example: 'Se detectó congestión en puerto 2',
    },
    probableRootCause: {
      type: 'string',
      example: 'Cable de fibra óptica dañado',
    },
    actionsTaken: {
      type: 'string',
      example: 'Switchover a enlace terciario realizado',
    },
    additionalNotes: {
      type: 'string',
      example: 'Customer satisfied with response time',
    },
  },
};

/**
 * ================================================================
 * SCHEMA: Ticket (Response)
 * ================================================================
 * Objeto ticket completo
 */
export const TICKET_SCHEMA = {
  type: 'object',
  title: 'Ticket',
  description: 'Incidente/ticket en el sistema',
  properties: {
    id: {
      type: 'number',
      example: 1001,
    },
    code: {
      type: 'string',
      description: 'Código único del ticket (auto-generado)',
      example: 'TK-2026-001001',
    },
    status: {
      type: 'string',
      enum: ['OPEN', 'RESOLVED', 'CLOSED', 'CANCELLED'],
      example: 'OPEN',
    },
    clientRfc: {
      type: 'string',
      example: 'ABC123456XYZ',
    },
    serviceContractId: {
      type: 'number',
      example: 42,
    },
    impactLevel: {
      type: 'string',
      enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'],
      example: 'CRITICAL',
    },
    problemDescription: {
      type: 'string',
      example: 'Servicio de internet completamente caído',
    },
    actionsTaken: {
      type: 'string',
      example: 'Se reemplazó el router principal fallido',
    },
    serviceStatus: {
      type: 'string',
      example: 'Operación completamente normalizada, servicio OK',
    },
    createdAt: {
      type: 'string',
      format: 'date-time',
      example: '2026-02-12T09:15:00.000Z',
    },
    resolvedAt: {
      type: 'string',
      format: 'date-time',
      example: '2026-02-12T10:45:00.000Z',
    },
    closedAt: {
      type: 'string',
      format: 'date-time',
      example: '2026-02-12T11:00:00.000Z',
    },
  },
};

/**
 * ================================================================
 * SCHEMA: TicketHistory (Response)
 * ================================================================
 * Evento de auditoría de ticket
 */
export const TICKET_HISTORY_SCHEMA = {
  type: 'object',
  title: 'TicketHistory',
  description: 'Evento de auditoría inmutable del ticket',
  properties: {
    id: {
      type: 'number',
      example: 5001,
    },
    ticketId: {
      type: 'number',
      example: 1001,
    },
    eventType: {
      type: 'string',
      enum: ['CREATED', 'UPDATED', 'RESOLVED', 'CLOSED', 'CANCELLED'],
      example: 'CREATED',
    },
    fromStatus: {
      type: 'string',
      enum: ['OPEN', 'RESOLVED', 'CLOSED', 'CANCELLED', null],
      example: null,
    },
    toStatus: {
      type: 'string',
      enum: ['OPEN', 'RESOLVED', 'CLOSED', 'CANCELLED'],
      example: 'OPEN',
    },
    performedBy: {
      type: 'object',
      properties: {
        id: { type: 'number' },
        name: { type: 'string' },
        email: { type: 'string' },
      },
    },
    metadata: {
      type: 'object',
      description: 'Datos adicionales del evento',
      example: {
        changes: { problemDescription: 'latencia → caída total' },
        reason: 'Initial diagnosis update',
      },
    },
    createdAt: {
      type: 'string',
      format: 'date-time',
      example: '2026-02-12T09:15:00.000Z',
    },
  },
};

/**
 * ================================================================
 * SCHEMA: LibreNmsAlert (Response)
 * ================================================================
 * Alerta de LibreNMS
 */
export const LIBRENMS_ALERT_SCHEMA = {
  type: 'object',
  title: 'LibreNmsAlert',
  description: 'Alerta de monitoreo desde LibreNMS',
  properties: {
    id: {
      type: 'number',
      example: 3001,
    },
    alertId: {
      type: 'string',
      description: 'ID único de la alerta en LibreNMS',
      example: 'librenms-alert-12345',
    },
    alertName: {
      type: 'string',
      description: 'Nombre de la alerta',
      example: 'Memory Usage Critical',
    },
    severity: {
      type: 'string',
      enum: ['critical', 'high', 'medium', 'low', 'info'],
      example: 'critical',
    },
    state: {
      type: 'string',
      description: 'Estado de la alerta',
      example: 'firing',
    },
    deviceHost: {
      type: 'string',
      description: 'Host/hostname del dispositivo',
      example: 'router-main-dc1',
    },
    deviceIp: {
      type: 'string',
      description: 'IP del dispositivo',
      example: '192.168.1.100',
    },
    detectedAt: {
      type: 'string',
      format: 'date-time',
      example: '2026-02-12T10:15:00.000Z',
    },
    read: {
      type: 'boolean',
      description: 'Alerta leída por usuario',
      example: false,
    },
    resolved: {
      type: 'boolean',
      description: 'Alerta resuelta/cleared',
      example: false,
    },
  },
};

/**
 * ================================================================
 * SCHEMA: LibreNmsCreateTicketDto
 * ================================================================
 * Payload para registrar alerta desde LibreNMS
 */
export const LIBRENMS_CREATE_TICKET_SCHEMA = {
  type: 'object',
  title: 'LibreNmsAlertRequest',
  description:
    'Payload enviado por LibreNMS al registrar una alerta (x-librenms-token)',
  properties: {
    alert_id: {
      type: 'string',
      example: '12345',
    },
    alert_name: {
      type: 'string',
      example: 'Memory Usage Critical',
    },
    severity: {
      type: 'string',
      enum: ['critical', 'high', 'medium', 'low', 'info'],
      example: 'critical',
    },
    device: {
      type: 'object',
      properties: {
        hostname: { type: 'string', example: 'router-main' },
        ip: { type: 'string', example: '192.168.1.100' },
        location: { type: 'string', example: 'Data Center 1' },
      },
    },
    service: {
      type: 'object',
      properties: {
        client_rfc: { type: 'string', example: 'ABC123456XYZ' },
        service_contract_name: { type: 'string', example: 'GOLD' },
      },
    },
    timestamps: {
      type: 'object',
      properties: {
        detected_at: { type: 'string', format: 'date-time' },
      },
    },
  },
};

/**
 * ================================================================
 * SCHEMA: LibreNmsAlertUpdateDto
 * ================================================================
 * Actualización de alerta desde UI
 */
export const LIBRENMS_ALERT_UPDATE_SCHEMA = {
  type: 'object',
  title: 'LibreNmsAlertUpdateRequest',
  description: 'Marcar alerta como leída o resuelta',
  properties: {
    read: {
      type: 'boolean',
      description: 'Marcar como leída',
      example: true,
    },
    resolved: {
      type: 'boolean',
      description: 'Marcar como resuelta',
      example: false,
    },
  },
};

/**
 * ================================================================
 * SCHEMA: LibreNmsAlertClearDto
 * ================================================================
 * Notificación de LibreNMS que alerta fue resuelta
 */
export const LIBRENMS_ALERT_CLEAR_SCHEMA = {
  type: 'object',
  title: 'LibreNmsAlertClearRequest',
  description: 'Notificación de LibreNMS: alerta resuelta/cleared',
  properties: {
    alert_id: {
      type: 'string',
      example: '12345',
    },
    alert_name: {
      type: 'string',
      example: 'Memory Usage Critical',
    },
    alert_state: {
      type: 'string',
      description: 'Estado de la alerta (recovered, cleared, resolved)',
      example: 'recovered',
    },
    timestamps: {
      type: 'object',
      properties: {
        cleared_at: {
          type: 'string',
          format: 'date-time',
          example: '2026-02-12T11:30:00.000Z',
        },
      },
    },
  },
};

/**
 * ================================================================
 * SCHEMA: ImportResult (CSV Import Response)
 * ================================================================
 */
export const IMPORT_RESULT_SCHEMA = {
  type: 'object',
  title: 'ImportResult',
  description: 'Resultado de importación de CSV',
  properties: {
    summary: {
      type: 'object',
      properties: {
        totalRows: {
          type: 'number',
          description: 'Total de filas en CSV',
          example: 3,
        },
        validRows: {
          type: 'number',
          description: 'Filas válidas procesadas',
          example: 3,
        },
        invalidRows: {
          type: 'number',
          description: 'Filas con errores de parseo',
          example: 0,
        },
        clientsUpserted: {
          type: 'number',
          description: 'Clientes creados o actualizados',
          example: 3,
        },
        serviceContractsUpserted: {
          type: 'number',
          description: 'Contratos creados o actualizados',
          example: 3,
        },
      },
    },
    errors: {
      type: 'array',
      description: 'Lista de errores de validación',
      items: {
        type: 'object',
        properties: {
          row: { type: 'number' },
          reason: { type: 'string' },
        },
      },
      example: [],
    },
  },
};

// ================================================================
// PARTE 5: DEFINICIONES DE RESPUESTAS HTTP ESTÁNDAR
// ================================================================

export const STANDARD_ERROR_RESPONSES = {
  UNAUTHORIZED: {
    status: 401,
    description: 'Token JWT inválido, expirado o ausente',
    schema: {
      type: 'object',
      example: {
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid or expired JWT token',
          timestamp: '2026-02-12T10:15:30.000Z',
        },
      },
    },
  },
  FORBIDDEN: {
    status: 403,
    description: 'Usuario autenticado pero sin permisos para el recurso',
    schema: {
      type: 'object',
      example: {
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Only ADMIN users can perform this action',
          timestamp: '2026-02-12T10:15:30.000Z',
        },
      },
    },
  },
  NOT_FOUND: {
    status: 404,
    description: 'Recurso solicitado no existe',
    schema: {
      type: 'object',
      example: {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Ticket with id 9999 not found',
          timestamp: '2026-02-12T10:15:30.000Z',
        },
      },
    },
  },
  VALIDATION_ERROR: {
    status: 400,
    description: 'Payload de solicitud es inválido o no cumple esquema',
    schema: {
      type: 'object',
      example: {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'RFC must be 12-13 characters',
          timestamp: '2026-02-12T10:15:30.000Z',
          details: {
            field: 'rfc',
            constraint: 'length',
          },
        },
      },
    },
  },
  INVALID_STATE: {
    status: 422,
    description: 'Transición de estado no permitida o precondición no cumplida',
    schema: {
      type: 'object',
      example: {
        success: false,
        error: {
          code: 'INVALID_STATE',
          message:
            'Cannot close a ticket that is in OPEN state. Must be RESOLVED first.',
          timestamp: '2026-02-12T10:15:30.000Z',
        },
      },
    },
  },
  INTERNAL_ERROR: {
    status: 500,
    description: 'Error interno del servidor',
    schema: {
      type: 'object',
      example: {
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'An unexpected error occurred',
          timestamp: '2026-02-12T10:15:30.000Z',
        },
      },
    },
  },
};

// ================================================================
// PARTE 6: DOCUMENTACIÓN DE ENDPOINTS POR MÓDULO
// ================================================================

/**
 * ================================================================
 * MÓDULO: AUTH (1 endpoint)
 * ================================================================
 */

export const AUTH_ENDPOINTS = {
  DESCRIPTION:
    'Autenticación sin estado (stateless) basada en JWT. Único endpoint público.',

  /**
   * POST /auth/login
   * 
   * Autenticación de usuario y generación de token JWT
   * 
   * - Endpoint público (no requiere autenticación)
   * - Retorna: access_token válido por 24 horas + datos del usuario
   * - Seguridad: Las contraseñas se hash con bcrypt

   * Flujo:
   * 1. Cliente envía email y password
   * 2. Backend valida credenciales
   * 3. Si es válido: genera JWT con claims (id, email, role)
   * 4. Retorna token + datos de usuario
   * 5. Cliente almacena en localStorage/sessionStorage
   */
  LOGIN: {
    operationId: 'authLogin',
    summary: 'Iniciar sesión',
    description:
      'Autentica usuario y retorna JWT. Endpoint público (sin autenticación previa).',
    method: 'POST',
    path: '/auth/login',
    requestBody: {
      description: 'Credenciales de acceso',
      schema: LOGIN_REQUEST_SCHEMA,
    },
    responses: {
      '200': {
        description: 'Autenticación exitosa',
        schema: LOGIN_RESPONSE_SCHEMA,
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': {
        status: 401,
        description: 'Email o contraseña incorrectos',
      },
    },
  },
};

/**
 * ================================================================
 * MÓDULO: USERS (6 endpoints)
 * ================================================================
 */

export const USERS_ENDPOINTS = {
  DESCRIPTION:
    'Gestión de usuarios del sistema con CRUD completo. Soft-delete (desactivación) sin eliminar datos.',

  /**
   * POST /users
   * Crear usuario (ADMIN)
   */
  CREATE: {
    operationId: 'usersCreate',
    summary: 'Crear usuario',
    description: 'Crea un nuevo usuario. Solo ADMIN.',
    method: 'POST',
    path: '/users',
    roles: ['ADMIN'],
    requestBody: {
      description: 'Datos del nuevo usuario',
      schema: CREATE_USER_SCHEMA,
    },
    responses: {
      '201': {
        description: 'Usuario creado exitosamente',
        schema: USER_SCHEMA,
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '403': STANDARD_ERROR_RESPONSES.FORBIDDEN,
    },
  },

  /**
   * GET /users
   * Listar todos los usuarios (ADMIN)
   */
  LIST: {
    operationId: 'usersList',
    summary: 'Listar usuarios',
    description: 'Retorna lista de todos los usuarios. Solo ADMIN.',
    method: 'GET',
    path: '/users',
    roles: ['ADMIN'],
    parameters: [
      {
        name: 'skip',
        in: 'query',
        type: 'number',
        default: 0,
        description: 'Registros a saltar (paginación)',
      },
      {
        name: 'take',
        in: 'query',
        type: 'number',
        default: 10,
        description: 'Cantidad de registros a retornar',
      },
    ],
    responses: {
      '200': {
        description: 'Lista de usuarios',
        schema: {
          type: 'array',
          items: USER_SCHEMA,
        },
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '403': STANDARD_ERROR_RESPONSES.FORBIDDEN,
    },
  },

  /**
   * GET /users/me
   * Obtener perfil propio
   */
  GET_ME: {
    operationId: 'usersGetMe',
    summary: 'Obtener mi perfil',
    description: 'Retorna datos del usuario autenticado. Accesible a todos.',
    method: 'GET',
    path: '/users/me',
    responses: {
      '200': {
        description: 'Perfil del usuario autenticado',
        schema: USER_SCHEMA,
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
    },
  },

  /**
   * PATCH /users/me
   * Actualizar perfil propio
   */
  UPDATE_ME: {
    operationId: 'usersUpdateMe',
    summary: 'Actualizar mi perfil',
    description: 'Actualiza nombre y/o contraseña del usuario autenticado.',
    method: 'PATCH',
    path: '/users/me',
    requestBody: {
      description: 'Datos a actualizar',
      schema: UPDATE_SELF_USER_SCHEMA,
    },
    responses: {
      '200': {
        description: 'Perfil actualizado',
        schema: USER_SCHEMA,
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
    },
  },

  /**
   * GET /users/{id}
   * Obtener usuario por ID
   */
  GET_BY_ID: {
    operationId: 'usersGetById',
    summary: 'Obtener usuario por ID',
    description:
      'ADMIN: acceso completo. Otros usuarios: solo acceso a su propio perfil.',
    method: 'GET',
    path: '/users/{id}',
    parameters: [
      {
        name: 'id',
        in: 'path',
        type: 'number',
        required: true,
        description: 'ID del usuario',
      },
    ],
    responses: {
      '200': {
        description: 'Datos del usuario',
        schema: USER_SCHEMA,
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '403': STANDARD_ERROR_RESPONSES.FORBIDDEN,
      '404': STANDARD_ERROR_RESPONSES.NOT_FOUND,
    },
  },

  /**
   * PATCH /users/{id}
   * Actualizar usuario (ADMIN)
   */
  UPDATE: {
    operationId: 'usersUpdate',
    summary: 'Actualizar usuario',
    description: 'Solo ADMIN. Puede cambiar nombre, email, rol y estado.',
    method: 'PATCH',
    path: '/users/{id}',
    roles: ['ADMIN'],
    parameters: [
      {
        name: 'id',
        in: 'path',
        type: 'number',
        required: true,
        description: 'ID del usuario a actualizar',
      },
    ],
    requestBody: {
      description: 'Campos a actualizar',
      schema: ADMIN_UPDATE_USER_SCHEMA,
    },
    responses: {
      '200': {
        description: 'Usuario actualizado',
        schema: USER_SCHEMA,
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '403': STANDARD_ERROR_RESPONSES.FORBIDDEN,
      '404': STANDARD_ERROR_RESPONSES.NOT_FOUND,
    },
  },
};

/**
 * ================================================================
 * MÓDULO: CLIENTS (7 endpoints)
 * ================================================================
 */

export const CLIENTS_ENDPOINTS = {
  DESCRIPTION:
    'Gestión de clientes (empresas/proveedores). RFC único. Soft-delete.',

  CREATE: {
    operationId: 'clientsCreate',
    summary: 'Crear cliente',
    description: 'Solo ADMIN. RFC debe ser único (12-13 caracteres).',
    method: 'POST',
    path: '/clients',
    roles: ['ADMIN'],
    requestBody: {
      schema: CREATE_CLIENT_SCHEMA,
    },
    responses: {
      '201': {
        description: 'Cliente creado',
        schema: CLIENT_SCHEMA,
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '403': STANDARD_ERROR_RESPONSES.FORBIDDEN,
    },
  },

  LIST_ALL: {
    operationId: 'clientsListAll',
    summary: 'Listar clientes',
    description:
      'ADMIN: todos. TECNICO/INGENIERO: solo activos. ADMIN puede incluir desactivados.',
    method: 'GET',
    path: '/clients/all',
    parameters: [
      {
        name: 'includeInactive',
        in: 'query',
        type: 'boolean',
        description: 'Incluir clientes desactivados (ADMIN)',
      },
    ],
    responses: {
      '200': {
        description: 'Lista de clientes',
        schema: {
          type: 'array',
          items: CLIENT_SCHEMA,
        },
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
    },
  },

  SEARCH: {
    operationId: 'clientsSearch',
    summary: 'Buscar clientes',
    description:
      'Búsqueda autocomplete por RFC o nombre. Solo clientes activos.',
    method: 'GET',
    path: '/clients/search',
    parameters: [
      {
        name: 'q',
        in: 'query',
        type: 'string',
        description: 'Término de búsqueda (RFC o parte del nombre)',
        example: 'ABC',
      },
    ],
    responses: {
      '200': {
        description: 'Resultados de búsqueda',
        schema: {
          type: 'array',
          items: CLIENT_SCHEMA,
        },
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
    },
  },

  GET_BY_RFC: {
    operationId: 'clientsGetByRfc',
    summary: 'Obtener cliente por RFC',
    method: 'GET',
    path: '/clients/{rfc}',
    parameters: [
      {
        name: 'rfc',
        in: 'path',
        type: 'string',
        required: true,
        description: 'RFC del cliente (12-13 caracteres)',
      },
    ],
    responses: {
      '200': {
        description: 'Datos del cliente',
        schema: CLIENT_SCHEMA,
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '404': STANDARD_ERROR_RESPONSES.NOT_FOUND,
    },
  },

  UPDATE: {
    operationId: 'clientsUpdate',
    summary: 'Actualizar cliente',
    description: 'Solo ADMIN.',
    method: 'PATCH',
    path: '/clients/{rfc}',
    roles: ['ADMIN'],
    parameters: [
      {
        name: 'rfc',
        in: 'path',
        type: 'string',
        required: true,
      },
    ],
    requestBody: {
      schema: UPDATE_CLIENT_SCHEMA,
    },
    responses: {
      '200': {
        description: 'Cliente actualizado',
        schema: CLIENT_SCHEMA,
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
    },
  },

  DEACTIVATE: {
    operationId: 'clientsDeactivate',
    summary: 'Desactivar cliente',
    description: 'Soft-delete: marca cliente como inactivo sin eliminar datos.',
    method: 'PATCH',
    path: '/clients/{rfc}/deactivate',
    roles: ['ADMIN'],
    parameters: [
      {
        name: 'rfc',
        in: 'path',
        type: 'string',
        required: true,
      },
    ],
    responses: {
      '200': {
        description: 'Cliente desactivado',
        schema: CLIENT_SCHEMA,
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '404': STANDARD_ERROR_RESPONSES.NOT_FOUND,
    },
  },

  ACTIVATE: {
    operationId: 'clientsActivate',
    summary: 'Activar cliente',
    description: 'Reactiva un cliente desactivado.',
    method: 'PATCH',
    path: '/clients/{rfc}/activate',
    roles: ['ADMIN'],
    parameters: [
      {
        name: 'rfc',
        in: 'path',
        type: 'string',
        required: true,
      },
    ],
    responses: {
      '200': {
        description: 'Cliente activado',
        schema: CLIENT_SCHEMA,
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '404': STANDARD_ERROR_RESPONSES.NOT_FOUND,
    },
  },
};

/**
 * ================================================================
 * MÓDULO: SERVICE CONTRACTS (7 endpoints)
 * ================================================================
 */

export const SERVICE_CONTRACTS_ENDPOINTS = {
  DESCRIPTION:
    'Contratos de servicio con SLA y niveles de prioridad. Requerido para crear tickets.',

  CREATE: {
    operationId: 'serviceContractsCreate',
    summary: 'Crear contrato de servicio',
    description: 'Solo ADMIN.',
    method: 'POST',
    path: '/service-contracts',
    roles: ['ADMIN'],
    requestBody: {
      schema: CREATE_SERVICE_CONTRACT_SCHEMA,
    },
    responses: {
      '201': {
        description: 'Contrato creado',
        schema: SERVICE_CONTRACT_SCHEMA,
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '403': STANDARD_ERROR_RESPONSES.FORBIDDEN,
    },
  },

  LIST: {
    operationId: 'serviceContractsList',
    summary: 'Listar contratos de servicio',
    method: 'GET',
    path: '/service-contracts',
    responses: {
      '200': {
        description: 'Lista de contratos',
        schema: {
          type: 'array',
          items: SERVICE_CONTRACT_SCHEMA,
        },
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
    },
  },

  LIST_BY_CLIENT: {
    operationId: 'serviceContractsListByClient',
    summary: 'Listar contratos de cliente',
    description: 'Retorna todos los contratos activos de un cliente.',
    method: 'GET',
    path: '/service-contracts/client/{rfc}',
    parameters: [
      {
        name: 'rfc',
        in: 'path',
        type: 'string',
        required: true,
        description: 'RFC del cliente',
      },
    ],
    responses: {
      '200': {
        description: 'Contratos del cliente',
        schema: {
          type: 'array',
          items: SERVICE_CONTRACT_SCHEMA,
        },
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '404': STANDARD_ERROR_RESPONSES.NOT_FOUND,
    },
  },

  GET_BY_ID: {
    operationId: 'serviceContractsGetById',
    summary: 'Obtener contrato por ID',
    method: 'GET',
    path: '/service-contracts/{id}',
    parameters: [
      {
        name: 'id',
        in: 'path',
        type: 'number',
        required: true,
      },
    ],
    responses: {
      '200': {
        description: 'Datos del contrato',
        schema: SERVICE_CONTRACT_SCHEMA,
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '404': STANDARD_ERROR_RESPONSES.NOT_FOUND,
    },
  },

  UPDATE: {
    operationId: 'serviceContractsUpdate',
    summary: 'Actualizar contrato',
    description: 'Solo ADMIN e INGENIERO.',
    method: 'PATCH',
    path: '/service-contracts/{id}',
    roles: ['ADMIN', 'INGENIERO'],
    parameters: [
      {
        name: 'id',
        in: 'path',
        type: 'number',
        required: true,
      },
    ],
    requestBody: {
      schema: UPDATE_SERVICE_CONTRACT_SCHEMA,
    },
    responses: {
      '200': {
        description: 'Contrato actualizado',
        schema: SERVICE_CONTRACT_SCHEMA,
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
    },
  },

  DEACTIVATE: {
    operationId: 'serviceContractsDeactivate',
    summary: 'Desactivar contrato',
    description: 'Soft-delete del contrato.',
    method: 'PATCH',
    path: '/service-contracts/{id}/deactivate',
    roles: ['ADMIN'],
    parameters: [
      {
        name: 'id',
        in: 'path',
        type: 'number',
        required: true,
      },
    ],
    responses: {
      '200': {
        description: 'Contrato desactivado',
        schema: SERVICE_CONTRACT_SCHEMA,
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
    },
  },

  ACTIVATE: {
    operationId: 'serviceContractsActivate',
    summary: 'Activar contrato',
    description: 'Reactiva un contrato desactivado.',
    method: 'PATCH',
    path: '/service-contracts/{id}/activate',
    roles: ['ADMIN'],
    parameters: [
      {
        name: 'id',
        in: 'path',
        type: 'number',
        required: true,
      },
    ],
    responses: {
      '200': {
        description: 'Contrato activado',
        schema: SERVICE_CONTRACT_SCHEMA,
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
    },
  },
};

/**
 * ================================================================
 * MÓDULO: TICKETS (7 endpoints)
 * ================================================================
 *
 * CICLO DE VIDA:
 * OPEN → RESOLVED (requiere actionsTaken)
 *      → CANCELLED (solo desde OPEN)
 * RESOLVED → CLOSED (requiere serviceStatus)
 * CLOSED → [fin del ciclo]
 * CANCELLED → [fin del ciclo]
 */

export const TICKETS_ENDPOINTS = {
  DESCRIPTION:
    'Gestión de tickets/incidentes. Ciclo de vida: OPEN → RESOLVED → CLOSED (o CANCELLED). ' +
    'Auditoría 100% inmutable.',

  CREATE: {
    operationId: 'ticketsCreate',
    summary: 'Crear ticket',
    description:
      'Crea un nuevo incidente. Solo ADMIN, INGENIERO, TECNICO. Requiere cliente y contrato válidos.',
    method: 'POST',
    path: '/tickets',
    roles: ['ADMIN', 'INGENIERO', 'TECNICO'],
    requestBody: {
      schema: CREATE_TICKET_SCHEMA,
    },
    responses: {
      '201': {
        description: 'Ticket creado',
        schema: TICKET_SCHEMA,
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '404': {
        ...STANDARD_ERROR_RESPONSES.NOT_FOUND,
        description: 'Cliente o contrato no existe',
      },
    },
  },

  LIST: {
    operationId: 'ticketsList',
    summary: 'Listar tickets',
    description:
      'Lista tickets con filtros. Scope: "mine" (mis tickets) o "all" (todos).',
    method: 'GET',
    path: '/tickets',
    parameters: [
      {
        name: 'scope',
        in: 'query',
        type: 'string',
        enum: ['mine', 'all'],
        description: 'Alcance: propios tickets o todos',
        example: 'mine',
      },
      {
        name: 'status',
        in: 'query',
        type: 'string',
        enum: ['OPEN', 'RESOLVED', 'CLOSED', 'CANCELLED'],
        description: 'Filtrar por estado',
      },
      {
        name: 'impact',
        in: 'query',
        type: 'string',
        enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'],
        description: 'Filtrar por impacto',
      },
      {
        name: 'code',
        in: 'query',
        type: 'string',
        description: 'Buscar por código único del ticket',
      },
      {
        name: 'rfc',
        in: 'query',
        type: 'string',
        description: 'Filtrar por RFC de cliente',
      },
      {
        name: 'from',
        in: 'query',
        type: 'string',
        format: 'date-time',
        description: 'Fecha inicio (ISO-8601)',
      },
      {
        name: 'to',
        in: 'query',
        type: 'string',
        format: 'date-time',
        description: 'Fecha fin (ISO-8601)',
      },
    ],
    responses: {
      '200': {
        description: 'Lista de tickets',
        schema: {
          type: 'array',
          items: TICKET_SCHEMA,
        },
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
    },
  },

  GET_BY_ID: {
    operationId: 'ticketsGetById',
    summary: 'Obtener ticket por ID',
    method: 'GET',
    path: '/tickets/{id}',
    parameters: [
      {
        name: 'id',
        in: 'path',
        type: 'number',
        required: true,
        description: 'ID del ticket',
      },
    ],
    responses: {
      '200': {
        description: 'Datos del ticket',
        schema: TICKET_SCHEMA,
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '404': STANDARD_ERROR_RESPONSES.NOT_FOUND,
    },
  },

  UPDATE: {
    operationId: 'ticketsUpdate',
    summary: 'Actualizar ticket',
    description:
      'Actualiza campos de ticket en estado OPEN (no cambia estado). ' +
      'Campos actualizables: problemDescription, initialFindings, probableRootCause, actionsTaken.',
    method: 'PATCH',
    path: '/tickets/{id}',
    parameters: [
      {
        name: 'id',
        in: 'path',
        type: 'number',
        required: true,
      },
    ],
    requestBody: {
      schema: UPDATE_TICKET_SCHEMA,
    },
    responses: {
      '200': {
        description: 'Ticket actualizado',
        schema: TICKET_SCHEMA,
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '404': STANDARD_ERROR_RESPONSES.NOT_FOUND,
      '422': {
        ...STANDARD_ERROR_RESPONSES.INVALID_STATE,
        description: 'No se puede actualizar ticket no en estado OPEN',
      },
    },
  },

  RESOLVE: {
    operationId: 'ticketsResolve',
    summary: 'Resolver ticket',
    description:
      'Transición: OPEN → RESOLVED. Requiere actionsTaken. ' +
      'Acceso: TECNICO, INGENIERO, ADMIN.',
    method: 'PATCH',
    path: '/tickets/{id}/resolve',
    roles: ['TECNICO', 'INGENIERO', 'ADMIN'],
    parameters: [
      {
        name: 'id',
        in: 'path',
        type: 'number',
        required: true,
      },
    ],
    requestBody: {
      description: 'Detalles de resolución',
      schema: {
        type: 'object',
        properties: {
          actionsTaken: {
            type: 'string',
            description: 'Acciones tomadas para resolver',
            example: 'Se reemplazó el router principal fallido',
          },
          additionalNotes: {
            type: 'string',
            description: 'Notas adicionales',
          },
          correctiveAction: {
            type: 'boolean',
            description: 'Es una acción correctiva',
          },
        },
        required: ['actionsTaken'],
      },
    },
    responses: {
      '200': {
        description: 'Ticket resuelto',
        schema: TICKET_SCHEMA,
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '404': STANDARD_ERROR_RESPONSES.NOT_FOUND,
      '422': {
        ...STANDARD_ERROR_RESPONSES.INVALID_STATE,
        description: 'Ticket no está en estado OPEN',
      },
    },
  },

  CLOSE: {
    operationId: 'ticketsClose',
    summary: 'Cerrar ticket',
    description:
      'Transición: RESOLVED → CLOSED. Requiere serviceStatus. ' +
      'Acceso: INGENIERO, ADMIN.',
    method: 'PATCH',
    path: '/tickets/{id}/close',
    roles: ['INGENIERO', 'ADMIN'],
    parameters: [
      {
        name: 'id',
        in: 'path',
        type: 'number',
        required: true,
      },
    ],
    requestBody: {
      description: 'Datos de cierre',
      schema: {
        type: 'object',
        properties: {
          serviceStatus: {
            type: 'string',
            description: 'Estado del servicio post-cierre',
            example: 'Operación completamente normalizada, servicio OK',
          },
        },
        required: ['serviceStatus'],
      },
    },
    responses: {
      '200': {
        description: 'Ticket cerrado',
        schema: TICKET_SCHEMA,
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '404': STANDARD_ERROR_RESPONSES.NOT_FOUND,
      '422': {
        ...STANDARD_ERROR_RESPONSES.INVALID_STATE,
        description: 'Ticket no está en estado RESOLVED',
      },
    },
  },

  CANCEL: {
    operationId: 'ticketsCancel',
    summary: 'Cancelar ticket',
    description: 'Transición: OPEN → CANCELLED. Solo ADMIN. Requiere reason.',
    method: 'PATCH',
    path: '/tickets/{id}/cancel',
    roles: ['ADMIN'],
    parameters: [
      {
        name: 'id',
        in: 'path',
        type: 'number',
        required: true,
      },
    ],
    requestBody: {
      description: 'Razón de cancelación',
      schema: {
        type: 'object',
        properties: {
          reason: {
            type: 'string',
            description: 'Razón de cancelación',
            example: 'Falsa alerta, cliente confirmó servicio operativo',
          },
        },
        required: ['reason'],
      },
    },
    responses: {
      '200': {
        description: 'Ticket cancelado',
        schema: TICKET_SCHEMA,
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '403': STANDARD_ERROR_RESPONSES.FORBIDDEN,
      '404': STANDARD_ERROR_RESPONSES.NOT_FOUND,
      '422': {
        ...STANDARD_ERROR_RESPONSES.INVALID_STATE,
        description: 'Ticket no está en estado OPEN',
      },
    },
  },
};

/**
 * ================================================================
 * MÓDULO: TICKET HISTORY (2 endpoints - READ-ONLY APPEND-ONLY)
 * ================================================================
 */

export const TICKET_HISTORY_ENDPOINTS = {
  DESCRIPTION:
    'Auditoría 100% inmutable del historial de tickets. APPEND-ONLY. Solo lectura.',

  GET_BY_TICKET: {
    operationId: 'ticketHistoryGetByTicket',
    summary: 'Obtener historial de ticket',
    description:
      'Auditoría completa e inmutable de cambios en un ticket específico.',
    method: 'GET',
    path: '/tickets/{ticketId}/history',
    parameters: [
      {
        name: 'ticketId',
        in: 'path',
        type: 'number',
        required: true,
        description: 'ID del ticket',
      },
    ],
    responses: {
      '200': {
        description: 'Historial del ticket',
        schema: {
          type: 'array',
          items: TICKET_HISTORY_SCHEMA,
        },
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '404': STANDARD_ERROR_RESPONSES.NOT_FOUND,
    },
  },

  GET_GLOBAL: {
    operationId: 'ticketHistoryGetGlobal',
    summary: 'Obtener auditoría global',
    description:
      'Auditoría global de todos los eventos de tickets con filtros avanzados.',
    method: 'GET',
    path: '/ticket-history',
    parameters: [
      {
        name: 'ticketId',
        in: 'query',
        type: 'number',
        description: 'Filtrar por ID de ticket',
      },
      {
        name: 'code',
        in: 'query',
        type: 'string',
        description: 'Filtrar por código de ticket',
      },
      {
        name: 'rfc',
        in: 'query',
        type: 'string',
        description: 'Filtrar por RFC de cliente',
      },
      {
        name: 'eventType',
        in: 'query',
        type: 'string',
        enum: ['CREATED', 'UPDATED', 'RESOLVED', 'CLOSED', 'CANCELLED'],
        description: 'Tipo de evento',
      },
      {
        name: 'from',
        in: 'query',
        type: 'string',
        format: 'date-time',
        description: 'Fecha inicio',
      },
      {
        name: 'to',
        in: 'query',
        type: 'string',
        format: 'date-time',
        description: 'Fecha fin',
      },
    ],
    responses: {
      '200': {
        description: 'Eventos de auditoría',
        schema: {
          type: 'array',
          items: TICKET_HISTORY_SCHEMA,
        },
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
    },
  },
};

/**
 * ================================================================
 * MÓDULO: ADMIN IMPORT (1 endpoint)
 * ================================================================
 */

export const ADMIN_IMPORT_ENDPOINTS = {
  DESCRIPTION:
    'Importación masiva de clientes y contratos desde CSV. Solo ADMIN. Tolerante a fallos.',

  IMPORT_CLIENTS: {
    operationId: 'adminImportClients',
    summary: 'Importar clientes desde CSV',
    description:
      'Carga CSV con clientes y contratos. Procesa válidos, continúa en errores. ' +
      'Solo ADMIN. Formato: multipart/form-data con archivo "file".',
    method: 'POST',
    path: '/admin/import-clients',
    roles: ['ADMIN'],
    requestBody: {
      description: 'Archivo CSV',
      schema: {
        type: 'object',
        properties: {
          file: {
            type: 'string',
            format: 'binary',
            description:
              'CSV con columnas: clientRfc, clientNumber, companyName, businessName, location, ' +
              'contractName (GOLD/SILVER/BRONZE), priorityLevel, slaHours',
          },
        },
        required: ['file'],
      },
    },
    responses: {
      '200': {
        description: 'Importación completada',
        schema: IMPORT_RESULT_SCHEMA,
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '403': STANDARD_ERROR_RESPONSES.FORBIDDEN,
    },
  },
};

/**
 * ================================================================
 * MÓDULO: LIBRENMS INTEGRATION (4 endpoints)
 * ================================================================
 */

export const LIBRENMS_ENDPOINTS = {
  DESCRIPTION:
    'Integración con monitoreo LibreNMS. Backend-to-backend (x-librenms-token). ' +
    'Manejo de alertas sin crear tickets automáticos.',

  REGISTER_ALERT: {
    operationId: 'librenmsRegisterAlert',
    summary: 'Registrar alerta (desde LibreNMS)',
    description:
      'LibreNMS notifica alerta activa (firing). ' +
      'Backend: x-librenms-token. NO crea tickets (solo persistencia). Solo acepta (202).',
    method: 'POST',
    path: '/integrations/librenms/alert',
    auth: 'x-librenms-token',
    requestBody: {
      schema: LIBRENMS_CREATE_TICKET_SCHEMA,
    },
    responses: {
      '202': {
        description: 'Alerta aceptada',
        schema: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              example: 'accepted',
            },
          },
        },
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
    },
  },

  GET_ACTIVE_ALERTS: {
    operationId: 'librenmsGetActiveAlerts',
    summary: 'Obtener alertas activas',
    description:
      'Retorna alertas activas (no resueltas) para UI/campana. ' +
      'Frontend: Authorization header con JWT.',
    method: 'GET',
    path: '/integrations/librenms/alerts/active',
    responses: {
      '200': {
        description: 'Alertas activas',
        schema: {
          type: 'array',
          items: LIBRENMS_ALERT_SCHEMA,
        },
      },
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
    },
  },

  UPDATE_ALERT: {
    operationId: 'librenmsUpdateAlert',
    summary: 'Actualizar alerta',
    description: 'Marcar alerta como leída o resuelta desde UI.',
    method: 'PATCH',
    path: '/integrations/librenms/alerts/{id}',
    parameters: [
      {
        name: 'id',
        in: 'path',
        type: 'string',
        required: true,
        description: 'ID de la alerta',
      },
    ],
    requestBody: {
      schema: LIBRENMS_ALERT_UPDATE_SCHEMA,
    },
    responses: {
      '204': {
        description: 'Alerta actualizada (sin contenido)',
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
      '401': STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
      '404': STANDARD_ERROR_RESPONSES.NOT_FOUND,
    },
  },

  ALERT_CLEAR: {
    operationId: 'librenmsAlertClear',
    summary: 'Notificar alerta resuelta (desde LibreNMS)',
    description:
      'LibreNMS notifica que alerta fue resuelta/cleared. ' +
      'Backend: x-librenms-token. Actualiza estado de alerta (no impacta tickets).',
    method: 'POST',
    path: '/integrations/librenms/alert/clear',
    auth: 'x-librenms-token',
    requestBody: {
      schema: LIBRENMS_ALERT_CLEAR_SCHEMA,
    },
    responses: {
      '202': {
        description: 'Notificación aceptada',
        schema: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              example: 'accepted',
            },
          },
        },
      },
      '400': STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
    },
  },
};

// ================================================================
// PARTE 7: RESUMEN TOTAL DE ENDPOINTS
// ================================================================

export const ENDPOINTS_SUMMARY = {
  total: 32,
  byModule: {
    Auth: 1,
    Users: 6,
    Clients: 7,
    ServiceContracts: 7,
    Tickets: 7,
    TicketHistory: 2,
    AdminImport: 1,
    LibreNMS: 4,
  },
  byMethod: {
    POST: 7,
    GET: 14,
    PATCH: 11,
  },
};

// ================================================================
// PARTE 8: CONSTRUCCIÓN DEL DOCUMENTO OPENAPI
// ================================================================

type HttpMethod = 'get' | 'post' | 'patch' | 'put' | 'delete';

type EndpointDefinition = {
  operationId: string;
  summary: string;
  description?: string;
  method: string;
  path: string;
  roles?: string[];
  auth?: 'x-librenms-token';
  parameters?: Array<{
    name: string;
    in: 'query' | 'path' | 'header';
    type: string;
    required?: boolean;
    description?: string;
    enum?: string[];
    format?: string;
    default?: unknown;
    example?: unknown;
  }>;
  requestBody?: {
    description?: string;
    schema: Record<string, unknown>;
  };
  responses: Record<
    string,
    {
      description: string;
      schema?: Record<string, unknown>;
    }
  >;
};

const SCHEMAS = {
  LoginRequest: LOGIN_REQUEST_SCHEMA,
  LoginResponse: LOGIN_RESPONSE_SCHEMA,
  CreateUser: CREATE_USER_SCHEMA,
  AdminUpdateUser: ADMIN_UPDATE_USER_SCHEMA,
  UpdateSelfUser: UPDATE_SELF_USER_SCHEMA,
  User: USER_SCHEMA,
  CreateClient: CREATE_CLIENT_SCHEMA,
  UpdateClient: UPDATE_CLIENT_SCHEMA,
  Client: CLIENT_SCHEMA,
  CreateServiceContract: CREATE_SERVICE_CONTRACT_SCHEMA,
  UpdateServiceContract: UPDATE_SERVICE_CONTRACT_SCHEMA,
  ServiceContract: SERVICE_CONTRACT_SCHEMA,
  CreateTicket: CREATE_TICKET_SCHEMA,
  UpdateTicket: UPDATE_TICKET_SCHEMA,
  Ticket: TICKET_SCHEMA,
  TicketHistory: TICKET_HISTORY_SCHEMA,
  LibreNmsAlert: LIBRENMS_ALERT_SCHEMA,
  LibreNmsCreateTicketRequest: LIBRENMS_CREATE_TICKET_SCHEMA,
  LibreNmsAlertUpdate: LIBRENMS_ALERT_UPDATE_SCHEMA,
  LibreNmsAlertClear: LIBRENMS_ALERT_CLEAR_SCHEMA,
  ImportResult: IMPORT_RESULT_SCHEMA,
};

const STANDARD_RESPONSES = {
  UnauthorizedError: STANDARD_ERROR_RESPONSES.UNAUTHORIZED,
  ForbiddenError: STANDARD_ERROR_RESPONSES.FORBIDDEN,
  NotFoundError: STANDARD_ERROR_RESPONSES.NOT_FOUND,
  ValidationError: STANDARD_ERROR_RESPONSES.VALIDATION_ERROR,
  InvalidStateError: STANDARD_ERROR_RESPONSES.INVALID_STATE,
  InternalError: STANDARD_ERROR_RESPONSES.INTERNAL_ERROR,
};

const MODULE_ENDPOINTS: Array<{ tag: string; endpoints: Record<string, any> }> =
  [
    { tag: 'Auth', endpoints: AUTH_ENDPOINTS },
    { tag: 'Users', endpoints: USERS_ENDPOINTS },
    { tag: 'Clients', endpoints: CLIENTS_ENDPOINTS },
    { tag: 'Service Contracts', endpoints: SERVICE_CONTRACTS_ENDPOINTS },
    { tag: 'Tickets', endpoints: TICKETS_ENDPOINTS },
    { tag: 'Ticket History', endpoints: TICKET_HISTORY_ENDPOINTS },
    { tag: 'Admin Import', endpoints: ADMIN_IMPORT_ENDPOINTS },
    { tag: 'LibreNMS Integration', endpoints: LIBRENMS_ENDPOINTS },
  ];

const getContentType = (schema: Record<string, unknown>) => {
  const properties = schema?.properties as Record<string, unknown> | undefined;
  const fileProperty = properties?.file;
  const filePropertyRecord =
    typeof fileProperty === 'object' && fileProperty !== null
      ? (fileProperty as Record<string, unknown>)
      : undefined;

  if (filePropertyRecord?.format === 'binary') {
    return 'multipart/form-data';
  }
  return 'application/json';
};

const buildRequestBody = (requestBody?: EndpointDefinition['requestBody']) => {
  if (!requestBody) {
    return undefined;
  }

  const contentType = getContentType(requestBody.schema);

  return {
    description: requestBody.description,
    required: true,
    content: {
      [contentType]: {
        schema: requestBody.schema,
      },
    },
  };
};

const buildParameters = (parameters?: EndpointDefinition['parameters']) => {
  if (!parameters || parameters.length === 0) {
    return undefined;
  }

  return parameters.map((param) => ({
    name: param.name,
    in: param.in,
    required: param.required ?? param.in === 'path',
    description: param.description,
    schema: {
      type: param.type,
      enum: param.enum,
      format: param.format,
      default: param.default,
    },
    example: param.example,
  }));
};

const buildResponses = (responses: EndpointDefinition['responses']) => {
  const mapped: Record<string, any> = {};
  Object.entries(responses).forEach(([status, response]) => {
    mapped[status] = {
      description: response.description,
      ...(response.schema
        ? {
            content: {
              'application/json': {
                schema: response.schema,
              },
            },
          }
        : {}),
    };
  });

  return mapped;
};

const buildPathItem = (endpoint: EndpointDefinition, tag: string) => {
  const method = endpoint.method.toLowerCase() as HttpMethod;
  const operation: Record<string, any> = {
    tags: [tag],
    operationId: endpoint.operationId,
    summary: endpoint.summary,
    description: endpoint.description,
    parameters: buildParameters(endpoint.parameters),
    requestBody: buildRequestBody(endpoint.requestBody),
    responses: buildResponses(endpoint.responses),
  };

  if (endpoint.roles && endpoint.roles.length > 0) {
    operation['x-roles'] = endpoint.roles;
  }

  if (endpoint.auth === 'x-librenms-token') {
    operation.security = [{ 'x-librenms-token': [] }];
  }

  if (endpoint.path === '/auth/login') {
    operation.security = [];
  }

  return { method, operation };
};

const buildPaths = () => {
  const paths: Record<string, Record<string, unknown>> = {};

  MODULE_ENDPOINTS.forEach((module) => {
    Object.entries(module.endpoints).forEach(([key, value]) => {
      if (key === 'DESCRIPTION') {
        return;
      }

      const endpoint = value as EndpointDefinition;
      const { method, operation } = buildPathItem(endpoint, module.tag);

      if (!paths[endpoint.path]) {
        paths[endpoint.path] = {};
      }

      paths[endpoint.path][method] = operation;
    });
  });

  return paths;
};

export const swaggerDocument = {
  ...swaggerConfig,
  openapi: '3.0.0',
  security: [{ bearerAuth: [] }],
  paths: buildPaths(),
  components: {
    schemas: SCHEMAS,
    responses: Object.fromEntries(
      Object.entries(STANDARD_RESPONSES).map(([key, response]) => [
        key,
        {
          description: response.description,
          content: {
            'application/json': {
              schema: response.schema,
            },
          },
        },
      ]),
    ),
  },
};

// ================================================================
// FIN DEL ARCHIVO
// ================================================================

export default {
  swaggerConfig,
  // Enums
  UserRole,
  ImpactLevel,
  TicketStatus,
  TicketEventType,
  ServiceContractName,
  LibreNmsSeverity,
  // Schemas
  LOGIN_REQUEST_SCHEMA,
  LOGIN_RESPONSE_SCHEMA,
  CREATE_USER_SCHEMA,
  USER_SCHEMA,
  CREATE_CLIENT_SCHEMA,
  CLIENT_SCHEMA,
  CREATE_SERVICE_CONTRACT_SCHEMA,
  SERVICE_CONTRACT_SCHEMA,
  CREATE_TICKET_SCHEMA,
  TICKET_SCHEMA,
  TICKET_HISTORY_SCHEMA,
  LIBRENMS_ALERT_SCHEMA,
  IMPORT_RESULT_SCHEMA,
  // Responses
  STANDARD_ERROR_RESPONSES,
  // Mappings
  IMPACT_LEVEL_TO_SLA_HOURS,
  LIBRENMS_SEVERITY_MAP,
  TICKET_STATUS_TRANSITIONS,
  // Endpoints
  AUTH_ENDPOINTS,
  USERS_ENDPOINTS,
  CLIENTS_ENDPOINTS,
  SERVICE_CONTRACTS_ENDPOINTS,
  TICKETS_ENDPOINTS,
  TICKET_HISTORY_ENDPOINTS,
  ADMIN_IMPORT_ENDPOINTS,
  LIBRENMS_ENDPOINTS,
  ENDPOINTS_SUMMARY,
};
