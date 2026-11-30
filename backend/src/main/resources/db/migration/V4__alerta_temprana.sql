-- Alerta temprana de abandono: umbrales configurables por institución.
-- Sin fila para una institución se aplican los valores por defecto de AlertaConfig.
CREATE TABLE alerta_config (
    id                       bigserial    PRIMARY KEY,
    tenant_id                varchar(64)  NOT NULL UNIQUE,
    asistencia_aviso         double precision NOT NULL DEFAULT 80,
    asistencia_critica       double precision NOT NULL DEFAULT 65,
    min_clases               integer      NOT NULL DEFAULT 3,
    vencidas_aviso           integer      NOT NULL DEFAULT 1,
    vencidas_critico         integer      NOT NULL DEFAULT 3,
    nota_aprobado            double precision NOT NULL DEFAULT 5,
    caida_nota               double precision NOT NULL DEFAULT 1.5,
    dias_inactividad_aviso   integer      NOT NULL DEFAULT 10,
    dias_inactividad_critico integer      NOT NULL DEFAULT 21,
    aviso_semanal            boolean      NOT NULL DEFAULT true
);

-- Consultas frecuentes del cálculo de riesgo
CREATE INDEX IF NOT EXISTS idx_asistencias_asignatura ON asistencias (asignatura_id);
CREATE INDEX IF NOT EXISTS idx_entregas_tarea ON entregas (tarea_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_username_action ON audit_logs (username, action);
