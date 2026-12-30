[FiDLearn](../README.md) / Arquitectura

# Cómo se conectan los módulos

```mermaid
flowchart TD
  UI["React + TypeScript"] -->|HTTP y JWT| API["Spring Boot"]
  UI <-->|STOMP y SockJS| WS["Chat"]
  UI -->|Vídeo| J["Jitsi"]
  API -->|JPA| DB[("PostgreSQL")]
  API --> Q["FiDQuest"]
  Q -->|Fragmentos y vectores| DB
  Q -->|Embeddings y preguntas| O["Ollama"]
  API -->|Token de sala| UI
```

## Dónde empezar a leer

| Si quieres entender… | Empieza por… |
| --- | --- |
| Navegación y vistas privadas | [App.tsx](../frontend/src/app/App.tsx) y [módulos funcionales](../frontend/src/features) |
| Peticiones de la interfaz | [Cliente Axios](../frontend/src/api/client.ts) y [variables](../frontend/src/config/env.ts) |
| Inicio de sesión | [AuthController](../backend/src/main/java/com/fadd/controller/AuthController.java), [SecurityConfig](../backend/src/main/java/com/fadd/security/SecurityConfig.java) y [JwtUtil](../backend/src/main/java/com/fadd/security/JwtUtil.java) |
| Inscripción en asignaturas | [Servicio](../backend/src/main/java/com/fadd/service/AsignaturaService.java) y [pruebas](../backend/src/test/java/com/fadd/service/AsignaturaServiceTest.java) |
| Conversaciones | [WebSocketConfig](../backend/src/main/java/com/fadd/config/WebSocketConfig.java) |
| Salas virtuales | [Configuración de Jitsi](../backend/src/main/java/com/fadd/config/JitsiProperties.java) y [tokens de sala](../backend/src/main/java/com/fadd/service/SalasTokenService.java) |
| Moderación de texto | [ContentModerationService](../backend/src/main/java/com/fadd/service/ContentModerationService.java) |
| Cuestionarios generados | [Flujo de FiDQuest](fidquest.md) |

## Tres recorridos para depurar

**Acceso.** La interfaz envía el registro o inicio de sesión a `/api/auth/register` o `/api/auth/login`. El cliente de Axios añade el token de sesión a las solicitudes posteriores. La visibilidad de una pestaña es una decisión de la interfaz. La autorización se debe comprobar en el servidor.

**Chat.** El cliente se conecta a `/ws/chat` mediante SockJS. Los mensajes hacia la aplicación usan `/app`. El intermediario simple gestiona `/topic` y `/queue`, con `/user` para destinos de usuario. Si el resto de la web funciona pero el chat falla, revisa el origen de la página y el proxy de WebSocket.

**Videoconferencia.** El servidor prepara el token de sala y la interfaz carga la API externa de Jitsi. El servidor de vídeo es independiente. Configura `JITSI_APP_ID`, `JITSI_SECRET` y `JITSI_DOMAIN` en el servidor y las tres variables públicas `VITE_JITSI_*` del [ejemplo](../frontend/.env.example) en el cliente.

Consulta la [guía de seguridad](../SECURITY.md) antes de exponer una instancia.
