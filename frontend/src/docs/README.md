# FiDLearn

FiDLearn es una plataforma educativa con backend en Spring Boot y frontend en React + Vite. Este repositorio incluye el flujo de salas de videollamada con Jitsi y control de acceso por asignacion.

## Estructura

- `backend/`: API REST, seguridad, persistencia y generacion de tokens Jitsi.
- `frontend/`: interfaz web, consumo de API y embebido de Jitsi.

## Requisitos

- Java 21
- Node.js 18 o superior
- PostgreSQL
- Una instancia de Jitsi accesible por HTTPS

## Variables de entorno del backend

El backend lee estas variables desde `backend/src/main/resources/application.properties`:

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `DB_POOL_MAX`
- `JWT_SECRET`
- `JWT_EXPIRATION`
- `JITSI_SECRET`
- `JITSI_DOMAIN`
- `JITSI_APP_ID`
- `JITSI_TOKEN_TTL_MS`
- `JITSI_APP_NAME`

## Como ejecutar

### Backend

Desde `backend/`:

```bash
mvnw.cmd spring-boot:run
```

El backend arranca en el puerto `8081`.

### Frontend

Desde `frontend/`:

```bash
npm install
npm run dev
```

El frontend arranca en `http://localhost:5173`.

## Flujo de salas de videollamada

El flujo definido para Jitsi funciona asi:

1. Un administrador crea las salas desde la asignatura.
2. El backend crea las asignaciones de participantes con estado `PENDIENTE`.
3. El usuario selecciona una sala y solicita el token de acceso.
4. El backend valida que la persona exista, este asignada a la sala y no este ya en estado `UNIDO`.
5. Si ya esta en `UNIDO`, el backend devuelve conflicto con el mensaje: `Ya estas dentro de esta reunion. Debes salir antes de generar otro token`.
6. Si no esta dentro, el backend genera o reutiliza un JWT Jitsi que no haya expirado.
7. Cuando Jitsi informa que el usuario entra a la llamada, el frontend llama a `/api/salas/token/join` y el backend marca la asignacion como `UNIDO`.
8. Cuando el usuario sale, el frontend llama a `/api/salas/token/leave` y el backend marca la asignacion como `ABANDONADO`.
9. Mientras la asignacion esta en `UNIDO`, el boton de generar token queda deshabilitado en la interfaz.

## Estados de asignacion

La tabla de asignaciones reutiliza el campo `estado` para controlar presencia en la reunion:

- `PENDIENTE`: asignado, pero aun no entro a la videollamada.
- `UNIDO`: usuario dentro de la reunion.
- `ABANDONADO`: usuario ya salio de la reunion.

## Endpoints de salas

- `GET /api/salas/asignaturas/{asignaturaId}`: lista salas por asignatura.
- `POST /api/salas/token`: genera o reutiliza el token Jitsi.
- `POST /api/salas/token/join`: marca la asignacion como `UNIDO`.
- `POST /api/salas/token/leave`: marca la asignacion como `ABANDONADO`.

## Notas importantes

- El frontend construye la URL de Jitsi con `encodeURIComponent()` para el JWT.
- Si en una version anterior se llego a crear una columna extra para presencia, ya no hace falta en este flujo.
- Si el token falla con 409, normalmente significa que la asignacion sigue en `UNIDO`.
