[FiDLearn](../README.md) / Instalación local

# Del repositorio al primer inicio de sesión

Este recorrido usa Bash, una base de datos de desarrollo independiente y los modelos del perfil `ollama`. No lo ejecutes sobre una base de datos de producción. Hibernate está configurado con `ddl-auto=update` y Spring AI inicializa el esquema vectorial.

## 1. Preparar las herramientas

Usa un JDK 21, Node.js 24 como referencia, pnpm 11.1.2, PostgreSQL 16 con pgvector instalado, Ollama y OpenSSL. No necesitas instalar Maven por separado. Desde la raíz de FiDLearn comprueba las versiones.

```bash
java -version
node --version
pnpm --version
psql --version
ollama --version
```

Si falta pnpm, puedes instalar la versión fijada en [package.json](../frontend/package.json) con `npm install --global pnpm@11.1.2`. Usa pnpm para las dependencias del proyecto.

## 2. Preparar PostgreSQL

Abre `psql` con una cuenta que pueda crear roles, bases y extensiones. En una instalación nueva ejecuta lo siguiente. El comando de contraseña solicita el valor sin escribirlo en el historial SQL.

```sql
CREATE ROLE fidlearn LOGIN;
\password fidlearn
CREATE DATABASE fidlearn OWNER fidlearn;
\connect fidlearn
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS hstore;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
SELECT extname, extversion FROM pg_extension WHERE extname = 'vector';
```

Si la consulta no devuelve una fila, comprueba que instalaste pgvector para la versión del servidor al que te conectaste. Usa el propietario de la base para la aplicación local, sin concederle permisos de superusuario.

## 3. Configurar el servidor

En la raíz del repositorio ejecuta este bloque una sola vez. Crea `backend/.env` con permisos restringidos y conserva cualquier archivo previo. Para este ejemplo utiliza una contraseña alfanumérica larga para PostgreSQL y escribe la misma que asignaste al rol.

```bash
(
  set -eu
  cd backend
  umask 077
  set -C
  read -rsp 'Contraseña de PostgreSQL para fidlearn: ' dbpass
  printf '\n'
  test -n "$dbpass"
  jwt=$(openssl rand -base64 64 | tr -d '\n')
  jitsi=$(openssl rand -hex 32)
  cat > .env <<EOF
DB_URL=jdbc:postgresql://localhost:5432/fidlearn
DB_USERNAME=fidlearn
DB_PASSWORD=$dbpass
JWT_SECRET=$jwt
JITSI_SECRET=$jitsi
FIDQUEST_AI_PROFILE=ollama
OLLAMA_BASE_URL=http://localhost:11434
EOF
)
```

Si ya tienes un archivo, revisa esas claves manualmente. Spring lo lee desde el directorio de trabajo como archivo de propiedades. [JwtUtil](../backend/src/main/java/com/fadd/security/JwtUtil.java) decodifica la clave en Base64. Jitsi utiliza una clave distinta en texto. La clave de desarrollo permite configurar el servidor local, pero no da acceso a un servidor de videoconferencia ajeno.

## 4. Descargar los modelos de FiDQuest

Si Ollama no está activo, inicia `ollama serve` en otra terminal. Después ejecuta lo siguiente.

```bash
ollama pull llama3.1:8b
ollama pull mxbai-embed-large
ollama list
```

El primer modelo genera preguntas. El segundo representa los fragmentos de texto mediante vectores. Consulta [FiDQuest](fidquest.md) antes de cambiar de modelo.

## 5. Arrancar y comprobar

Abre dos terminales en la raíz del repositorio.

**Terminal A · API**

```bash
cd backend
sh mvnw spring-boot:run
```

En Windows puedes usar `mvnw.cmd spring-boot:run` desde el mismo directorio.

**Terminal B · interfaz**

```bash
curl -fsS http://localhost:8081/actuator/health
cd frontend
pnpm install --frozen-lockfile
pnpm run dev
```

Comprueba que el estado de salud es `UP` y abre [la pantalla de acceso](http://localhost:5173/login). Usa [el registro](http://localhost:5173/register) con datos ficticios o una cuenta de prueba existente. Una base vacía puede no tener asignaturas. Sigue la [guía de uso](guia.md) cuando tengas una asignada.

## Diagnóstico

| Síntoma | Qué revisar |
| --- | --- |
| No se resuelve `JWT_SECRET` | Arranca el proceso desde `backend` y comprueba la ubicación de `.env`. |
| Error al crear el índice vectorial | Comprueba la extensión, los permisos del esquema y las dimensiones del modelo. |
| La página carga pero la API falla | Verifica el puerto 8081. Sin `VITE_BACKEND_URL`, Vite reenvía `/api`, `/uploads` y `/ws`. Si cambias el destino, exporta la variable antes de iniciar Vite y reinicia el proceso. |
| No aparece el vídeo | Alinea servidor, dominio, URL del script, identificador y secreto de Jitsi. El ejemplo del cliente apunta a localhost y el servidor usa otro dominio por defecto. |
| La partida no se genera | Revisa la [secuencia de procesamiento del PDF](fidquest.md) y el estado de Ollama. |

Referencias del proyecto · [Spring](../backend/src/main/resources/application.properties) · [Perfil Ollama](../backend/src/main/resources/application-ollama.properties) · [Vite](../frontend/vite.config.ts) · [Variables del cliente](../frontend/.env.example)
