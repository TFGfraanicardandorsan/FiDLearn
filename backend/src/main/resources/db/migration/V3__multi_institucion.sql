-- =====================================================================
-- Multi-institución (multi-tenant)
-- Cada fila de negocio pertenece a una institución (tenant_id). Hibernate
-- filtra automáticamente todas las consultas por la institución activa
-- (@TenantId), así que los datos de un centro nunca son visibles desde otro.
-- Los datos existentes pasan a la institución 'default'.
-- =====================================================================

CREATE TABLE IF NOT EXISTS instituciones (
    codigo          varchar(64)  PRIMARY KEY,
    nombre          varchar(255) NOT NULL,
    nombre_corto    varchar(64),
    color_primario  varchar(16),
    logo_url        varchar(2048),
    dominio         varchar(255) UNIQUE,
    activa          boolean      NOT NULL DEFAULT true,
    creada_en       timestamp(6) NOT NULL DEFAULT now()
);

INSERT INTO instituciones (codigo, nombre, nombre_corto)
VALUES ('default', 'FiDLearn', 'FiDLearn')
ON CONFLICT (codigo) DO NOTHING;

ALTER TABLE anuncios ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE anuncios ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_anuncios_tenant ON anuncios (tenant_id);
ALTER TABLE asignacion_salas ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE asignacion_salas ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_asignacion_salas_tenant ON asignacion_salas (tenant_id);
ALTER TABLE asignaturas ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE asignaturas ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_asignaturas_tenant ON asignaturas (tenant_id);
ALTER TABLE asistencias ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE asistencias ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_asistencias_tenant ON asistencias (tenant_id);
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE audit_logs ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant ON audit_logs (tenant_id);
ALTER TABLE carpetas ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE carpetas ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_carpetas_tenant ON carpetas (tenant_id);
ALTER TABLE chat_grupos ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE chat_grupos ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_chat_grupos_tenant ON chat_grupos (tenant_id);
ALTER TABLE clases ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE clases ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_clases_tenant ON clases (tenant_id);
ALTER TABLE criterios_rubrica ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE criterios_rubrica ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_criterios_rubrica_tenant ON criterios_rubrica (tenant_id);
ALTER TABLE entregas ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE entregas ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_entregas_tenant ON entregas (tenant_id);
ALTER TABLE evaluation_bank_configs ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE evaluation_bank_configs ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_evaluation_bank_configs_tenant ON evaluation_bank_configs (tenant_id);
ALTER TABLE evaluation_configs ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE evaluation_configs ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_evaluation_configs_tenant ON evaluation_configs (tenant_id);
ALTER TABLE fidquest_chunks ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE fidquest_chunks ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_fidquest_chunks_tenant ON fidquest_chunks (tenant_id);
ALTER TABLE fidquest_cuestionarios ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE fidquest_cuestionarios ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_fidquest_cuestionarios_tenant ON fidquest_cuestionarios (tenant_id);
ALTER TABLE fidquest_documentos ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE fidquest_documentos ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_fidquest_documentos_tenant ON fidquest_documentos (tenant_id);
ALTER TABLE fidquest_exportaciones ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE fidquest_exportaciones ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_fidquest_exportaciones_tenant ON fidquest_exportaciones (tenant_id);
ALTER TABLE fidquest_opciones_pregunta ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE fidquest_opciones_pregunta ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_fidquest_opciones_pregunta_tenant ON fidquest_opciones_pregunta (tenant_id);
ALTER TABLE fidquest_partidas ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE fidquest_partidas ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_fidquest_partidas_tenant ON fidquest_partidas (tenant_id);
ALTER TABLE fidquest_preguntas ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE fidquest_preguntas ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_fidquest_preguntas_tenant ON fidquest_preguntas (tenant_id);
ALTER TABLE fidquest_respuestas_partida ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE fidquest_respuestas_partida ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_fidquest_respuestas_partida_tenant ON fidquest_respuestas_partida (tenant_id);
ALTER TABLE fidquest_usos_comodin ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE fidquest_usos_comodin ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_fidquest_usos_comodin_tenant ON fidquest_usos_comodin (tenant_id);
ALTER TABLE foro_respuestas ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE foro_respuestas ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_foro_respuestas_tenant ON foro_respuestas (tenant_id);
ALTER TABLE foro_temas ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE foro_temas ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_foro_temas_tenant ON foro_temas (tenant_id);
ALTER TABLE grados ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE grados ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_grados_tenant ON grados (tenant_id);
ALTER TABLE grupos ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE grupos ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_grupos_tenant ON grupos (tenant_id);
ALTER TABLE horarios_recurrentes ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE horarios_recurrentes ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_horarios_recurrentes_tenant ON horarios_recurrentes (tenant_id);
ALTER TABLE horarios_tutoria ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE horarios_tutoria ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_horarios_tutoria_tenant ON horarios_tutoria (tenant_id);
ALTER TABLE logros ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE logros ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_logros_tenant ON logros (tenant_id);
ALTER TABLE materiales ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE materiales ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_materiales_tenant ON materiales (tenant_id);
ALTER TABLE mensajes ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE mensajes ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_mensajes_tenant ON mensajes (tenant_id);
ALTER TABLE notificaciones ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE notificaciones ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_notificaciones_tenant ON notificaciones (tenant_id);
ALTER TABLE persona_logro ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE persona_logro ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_persona_logro_tenant ON persona_logro (tenant_id);
ALTER TABLE question_banks ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE question_banks ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_question_banks_tenant ON question_banks (tenant_id);
ALTER TABLE questions ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE questions ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_questions_tenant ON questions (tenant_id);
ALTER TABLE rubricas ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE rubricas ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_rubricas_tenant ON rubricas (tenant_id);
ALTER TABLE sala_tokens ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE sala_tokens ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_sala_tokens_tenant ON sala_tokens (tenant_id);
ALTER TABLE salas ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE salas ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_salas_tenant ON salas (tenant_id);
ALTER TABLE solicitudes_tutoria ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE solicitudes_tutoria ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_solicitudes_tutoria_tenant ON solicitudes_tutoria (tenant_id);
ALTER TABLE tareas ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE tareas ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_tareas_tenant ON tareas (tenant_id);
ALTER TABLE users ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE users ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_users_tenant ON users (tenant_id);
ALTER TABLE valoraciones ADD COLUMN IF NOT EXISTS tenant_id varchar(64) NOT NULL DEFAULT 'default';
ALTER TABLE valoraciones ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX IF NOT EXISTS idx_valoraciones_tenant ON valoraciones (tenant_id);

-- Las restricciones de unicidad globales pasan a ser por institución:
-- dos centros pueden tener un usuario 'jgarcia' o un grado 'Informática'.
DO $$
DECLARE r record;
BEGIN
    FOR r IN
        SELECT tc.table_name, tc.constraint_name
        FROM information_schema.table_constraints tc
        JOIN information_schema.constraint_column_usage ccu
          ON ccu.constraint_schema = tc.constraint_schema AND ccu.constraint_name = tc.constraint_name
        WHERE tc.constraint_type = 'UNIQUE'
          AND tc.table_schema = 'public'
          AND (tc.table_name, ccu.column_name) IN (
              ('users', 'username'), ('personas', 'email'), ('grados', 'nombre'),
              ('logros', 'codigo'), ('questions', 'hash'))
    LOOP
        EXECUTE format('ALTER TABLE %I DROP CONSTRAINT %I', r.table_name, r.constraint_name);
    END LOOP;
END $$;

ALTER TABLE users     ADD CONSTRAINT uk_users_tenant_username UNIQUE (tenant_id, username);
ALTER TABLE grados    ADD CONSTRAINT uk_grados_tenant_nombre  UNIQUE (tenant_id, nombre);
ALTER TABLE logros    ADD CONSTRAINT uk_logros_tenant_codigo  UNIQUE (tenant_id, codigo);
ALTER TABLE questions ADD CONSTRAINT uk_questions_tenant_hash UNIQUE (tenant_id, hash);
-- personas.email: la unicidad por institución la garantiza el servicio de registro
-- (la columna tenant_id vive en la tabla padre 'users').
