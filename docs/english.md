[FiDLearn](../README.md) / English

# FiDLearn for developers and educators

FiDLearn brings course materials, assignments, rubrics, grades and discussions into one workspace. Teachers can organise coursework and give feedback. Students can track their progress, request tutoring and practise with quizzes generated from PDF notes.

## Run locally

1. Clone the repository. Use JDK 21, Node.js 24 and pnpm 11.1.2. The Maven wrapper is included.
2. Follow the [database and environment commands](instalacion.md) to create a dedicated PostgreSQL database with pgvector and a local `backend/.env`. Use a Base64-encoded random key for JWT and a separate Jitsi secret. Never commit either one.
3. Start Ollama and pull `llama3.1:8b` and `mxbai-embed-large`. The latter produces the 1024-dimensional vectors expected by the current configuration.
4. From the repository root, run `cd backend && sh mvnw spring-boot:run`. Check [API health](http://localhost:8081/actuator/health).
5. In another terminal, run `cd frontend && pnpm install --frozen-lockfile && pnpm run dev` from the root. Open [the client](http://localhost:5173/login).

For a demo, use fictional accounts and a test course. In FiDQuest, select the course, upload a text-based PDF, wait for processing and generate a quiz. Check the answers against the source before using them in class. Video rooms require a separately configured Jitsi deployment.

[Architecture](arquitectura.md) · [FiDQuest](fidquest.md) · [Contribution guide](../CONTRIBUTING.md) · [Security](../SECURITY.md)
