<p align="center">
  <img src="docs/fidlearn.svg" width="100%" alt="FiDLearn · Plataforma educativa" />
</p>

<p align="center">
  <a href="https://github.com/TFGfraanicardandorsan/FiDLearn/wiki">Wiki</a> ·
  <a href="docs/guia.md">Guía de uso</a> ·
  <a href="docs/instalacion.md">Instalación local</a> ·
  <a href="docs/arquitectura.md">Arquitectura</a> ·
  <a href="docs/fidquest.md">FiDQuest</a> ·
  <a href="CONTRIBUTING.md">Contribuir</a>
</p>

**FiDLearn** reúne el trabajo de una asignatura en un mismo espacio. El profesorado puede publicar materiales, organizar tareas y evaluar con rúbricas. El alumnado puede consultar los criterios antes de entregar, seguir su progreso y practicar con cuestionarios generados a partir de sus apuntes.

> **English** · FiDLearn is a learning platform for coursework, assessment and student collaboration. Its FiDQuest module turns PDF study materials into practice quizzes using Ollama and PostgreSQL with pgvector. [English overview and setup](docs/english.md)

## Una semana de clase con FiDLearn

| Momento | Docente | Estudiante |
| --- | --- | --- |
| Antes de clase | Publica apuntes y un anuncio en la asignatura. | Consulta el calendario y descarga el material. |
| Durante la actividad | Organiza grupos y explica la rúbrica. | Plantea dudas en el foro y prepara la entrega. |
| Al evaluar | Revisa las entregas y comunica las notas. | Consulta las calificaciones, los comentarios y el progreso. |
| Al repasar | Prepara preguntas y simulacros. | Practica con FiDQuest o solicita una tutoría. |

Las opciones visibles dependen del rol y de la asignatura. Las salas virtuales requieren un servicio Jitsi compatible.

## Probar FiDQuest

Abre **FiDQuest**, sube un PDF de ejemplo con texto seleccionable y espera a que se procese. Genera un cuestionario, inicia una partida y contrasta las respuestas con el documento. La [guía de FiDQuest](docs/fidquest.md) explica cómo comprobar cada paso y qué hacer si falla la generación.

## Ejecutar en local

Necesitas Java 21, Node.js compatible con pnpm 11.1.2, PostgreSQL con pgvector y Ollama para el recorrido de IA. El repositorio incluye Maven Wrapper y el archivo de bloqueo de pnpm.

```bash
git clone https://github.com/TFGfraanicardandorsan/FiDLearn.git
cd FiDLearn
```

**Antes de arrancar**, sigue la [configuración de la base de datos, claves y modelos](docs/instalacion.md). Después, desde la raíz y en terminales independientes, ejecuta cada comando.

| Servicio | Comando | Comprobación |
| --- | --- | --- |
| API · Spring Boot 4 | `cd backend && sh mvnw spring-boot:run` | [Salud de la API](http://localhost:8081/actuator/health) |
| Web · React 18 y TypeScript | `cd frontend && pnpm install --frozen-lockfile && pnpm run dev` | [Inicio de sesión](http://localhost:5173/login) |

## Explorar el código

- [Interfaz](frontend/src/features) · módulos de asignaturas, salas, chat y FiDQuest. [Mapa de rutas](frontend/src/app/App.tsx).
- [Servidor](backend/src/main/java/com/fadd) · controladores, servicios, seguridad y persistencia. [Configuración](backend/src/main/resources/application.properties).
- [Pruebas](backend/src/test/java/com/fadd) · casos de negocio. [Cómo ejecutar las comprobaciones](CONTRIBUTING.md).

## Uso y derechos

Para demostraciones, usa cuentas ficticias y materiales que puedas compartir. Revisa los [límites de la configuración local](SECURITY.md) antes de utilizar datos reales.

FiDLearn · Todos los derechos reservados.
