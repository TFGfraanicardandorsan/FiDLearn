-- Sustituye a la antigua migración manual ChatSchemaMigration:
-- los mensajes de grupo no tienen destinatario individual.
ALTER TABLE mensajes ALTER COLUMN destinatario_id DROP NOT NULL;
