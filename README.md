# 🚀 FiDLearn: Plataforma Educativa Digital de Próxima Generación

![FiDLearn Banner](https://img.shields.io/badge/FiDLearn-Digital_Learning-blueviolet?style=for-the-badge&logo=react)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.0.3-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)

FiDLearn es un ecosistema educativo integral diseñado para modernizar la experiencia de aprendizaje. Combina la potencia de un backend robusto en **Spring Boot 4** con una interfaz dinámica y reactiva construida en **React + Vite**, ofreciendo herramientas avanzadas para la gestión académica, comunicación en tiempo real y aulas virtuales.

---

## ✨ Funcionalidades Destacadas

### 🎥 Aulas Virtuales con Control de Acceso Inteligente
Integración avanzada con **Jitsi Meet** para videollamadas. No es solo un embebido simple; incluye un flujo de seguridad propio:
- **Tokens Dinámicos**: Generación de JWTs firmados para acceso seguro.
- **Control de Presencia**: El sistema rastrea cuándo un alumno se une (`UNIDO`) o abandona (`ABANDONADO`) la sesión.
- **Prevención de Duplicados**: Sistema que evita que un usuario genere múltiples tokens simultáneos, garantizando la integridad de la sesión.

### 🛡️ Moderación de Contenido por IA Heurística
Un servicio de moderación inteligente (`ContentModerationService`) que protege el entorno educativo:
- **Detección de Lenguaje Ofensivo**: Análisis multilingüe (español/inglés).
- **Desafío al Leet Speak**: Capaz de detectar insultos camuflados con números o caracteres especiales (ej. `1d10t4`).
- **Análisis de Sentimiento Negativo**: Bloquea ataques personales y comportamientos disruptivos en valoraciones y foros.

### 💬 Ecosistema de Comunicación en Tiempo Real
- **Chat Basado en WebSockets**: Mensajería instantánea para grupos de asignaturas y chats privados.
- **Sistema de Notificaciones**: Alertas en tiempo real para nuevas tareas, anuncios y mensajes.
- **Foros de Discusión**: Espacios estructurados para el debate académico.

### 📊 Gestión Académica y Evaluación
- **Bancos de Preguntas**: Gestión centralizada de reactivos para evaluaciones dinámicas.
- **Configuración de Exámenes**: Herramientas para diseñar evaluaciones personalizadas con diferentes criterios.
- **Gestión de Tutorías**: Sistema completo de solicitud, validación de solapamientos y confirmación de citas.
- **Rúbricas de Evaluación**: Calificación basada en criterios detallados y niveles de desempeño.
- **Generación de PDFs**: Exportación automática de horarios y reportes académicos.

### 🏆 Gamificación y Progreso
- **Sistema de Logros**: Recompensas visuales por hitos alcanzados.
- **Seguimiento de Progreso**: Visualización detallada del avance del estudiante en sus asignaturas.

### 🔍 Trazabilidad y Cumplimiento Normativo
- **Audit Logs**: Registro detallado de acciones por usuario (`AuditLog`), incluyendo IPs y resultados de operaciones.
- **Seguridad**: Implementación de trazabilidad según normativas académicas, garantizando que cada interacción quede registrada para auditorías.

---

## 🏗️ Arquitectura del Proyecto

El proyecto sigue una arquitectura de **Cliente-Servidor** desacoplada, optimizada para escalabilidad y mantenibilidad.

### Diagrama de Arquitectura
```mermaid
graph TD
    subgraph Frontend [React + Vite + Tailwind]
        UI[Componentes UI]
        State[Context API / State]
        API_Client[Axios Client]
    end

    subgraph Backend [Spring Boot 4.0]
        Controller[REST Controllers]
        WS[WebSocket Endpoints]
        Service[Business Logic Layer]
        Security[Spring Security + JWT]
        Repo[Spring Data JPA]
    end

    subgraph Infrastructure
        DB[(PostgreSQL)]
        Jitsi[Jitsi Video Bridge]
        SMTP[Servidor Correo]
    end

    UI --> State
    State --> API_Client
    API_Client -- HTTP/REST --> Controller
    API_Client -- WS --> WS
    Controller --> Service
    WS --> Service
    Service --> Security
    Service --> Repo
    Repo --> DB
    Service --> Jitsi
    Service --> SMTP
```

### Tecnologías Core

| Capa | Tecnología |
| :--- | :--- |
| **Backend** | Java 21, Spring Boot 4, Spring Security, JPA/Hibernate |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Headless UI |
| **Persistencia** | PostgreSQL |
| **Seguridad** | JWT (JSON Web Tokens), BCrypt |
| **Comunicación** | WebSockets (STOMP), Jitsi API |
| **Documentación** | Swagger / OpenAPI (en proceso) |

---

## 📂 Estructura del Repositorio

### Backend (`/backend`)
Organizado siguiendo el patrón de capas estándar de Spring:
- `config/`: Configuraciones de seguridad, CORS y WebSockets.
- `controller/`: Endpoints REST y controladores de WebSocket.
- `models/`: Entidades de dominio (JPA).
- `service/`: Lógica de negocio (Moderación, Jitsi, Tutorías, etc.).
- `repository/`: Interfaces de acceso a datos.

### Frontend (`/frontend`)
Estructura moderna de React:
- `src/api/`: Definición de servicios y endpoints para consumo de API.
- `src/components/`: Componentes reutilizables organizados por funcionalidad (chat, tareas, etc.).
- `src/pages/`: Vistas principales de la aplicación.
- `src/context/`: Proveedores de estado global (Auth, UI).

---

## 🚀 Instalación y Configuración

### Requisitos Previos
- **Java 21**
- **Node.js 18+**
- **PostgreSQL 16**
- **Maven**

### Configuración del Backend
1. Crea una base de datos PostgreSQL llamada `fidlearn`.
2. Configura las variables de entorno o edita `backend/src/main/resources/application.properties`:
   ```properties
   DB_URL=jdbc:postgresql://localhost:5432/fidlearn
   DB_USERNAME=tu_usuario
   DB_PASSWORD=tu_contraseña
   JWT_SECRET=tu_secreto_super_seguro
   ```
3. Ejecuta el servidor:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```

### Configuración del Frontend
1. Instala las dependencias (usar `pnpm`):
    ```bash
    cd frontend
    corepack enable
    corepack prepare pnpm@11.1.2 --activate
    pnpm install
    ```
2. Inicia el servidor de desarrollo:
    ```bash
    pnpm run dev
    ```

Nota: Este proyecto usa `pnpm` (versión fijada en `frontend/package.json`). No ejecutar `npm install` en `frontend` y no eliminar `pnpm-lock.yaml`.

---

## 📄 Licencia
Este proyecto es parte del ecosistema FiDLearn. Todos los derechos reservados.

---
*Desarrollado con ❤️ para la educación digital.*
