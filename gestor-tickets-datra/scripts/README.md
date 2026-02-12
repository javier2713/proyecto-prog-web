Scripts - Gestor Tickets Datra
==============================

Este directorio contiene scripts operativos para tareas de soporte, pruebas y
automatizacion del backend.

Listado de scripts
------------------
- api-e2e-smoke.ts
	Proposito: Smoke test end-to-end de API e integracion.
	Que hace: Crea datos temporales (usuarios, clientes, contratos, tickets,
	alertas LibreNMS), valida endpoints principales, verifica CORS y que el
	frontend preview responda.
	Salida: Genera e2e-smoke-results.txt en esta misma carpeta.

- create-admin.ts
	Proposito: Crear el usuario ADMIN por defecto si no existe.
	Que hace: Inserta el usuario admin@datra.mx con rol ADMIN.

- e2e-smoke-results.txt
	Proposito: Reporte mas reciente del smoke test.
	Que hace: Se sobreescribe en cada ejecucion de api-e2e-smoke.js.

Como usar los scripts
---------------------
1) Levanta backend y frontend preview:
	 - npm run start (backend)
	 - npm run preview (frontend)
2) Ejecuta el smoke test:
	 - node scripts/api-e2e-smoke.ts
3) Crear usuario admin (solo si no existe):
	- npx ts-node scripts/create-admin.ts

Variables de entorno (opcionales)
--------------------------------
- API_BASE_URL: URL base del backend (por defecto http://localhost:3000)
- FRONT_URL: URL del frontend preview (por defecto http://localhost:4173)
- ADMIN_EMAIL: Email del usuario admin
- ADMIN_PASSWORD: Password del usuario admin
- LIBRENMS_TOKEN: Token para la integracion LibreNMS

Notas
-----
- El smoke test genera un unico reporte y lo sobrescribe en cada corrida.
- El smoke test crea datos temporales para validar el flujo. Limpia si lo
	necesitas.
