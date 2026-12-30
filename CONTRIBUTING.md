[FiDLearn](README.md) / Contribuciones

# Preparar un cambio

Describe el problema, el rol afectado y el resultado esperado. Para un cambio de interfaz, prepara una captura con datos ficticios. Comunica los problemas de seguridad por un [canal privado](SECURITY.md).

## Comprobaciones locales

Sigue la [instalación](docs/instalacion.md) y trabaja sobre una rama independiente. Ejecuta los comandos pertinentes desde la raíz con una base de pruebas.

```bash
(cd backend && sh mvnw -Dtest=AsignaturaServiceTest test)
(cd backend && sh mvnw test)
(cd frontend && pnpm install --frozen-lockfile && pnpm run build)
git diff --check
git status --short
```

La primera prueba cubre, entre otros casos, la inscripción repetida sin duplicados. La compilación de la interfaz ejecuta TypeScript y Vite. Prueba también el recorrido en el navegador con los roles afectados.

## Antes de solicitar revisión

- Explica qué cambió y cómo reproducirlo. Indica qué pruebas ejecutaste y cuáles quedaron pendientes.
- Mantén el archivo de bloqueo de pnpm. Si cambias una variable, actualiza el ejemplo y la guía de instalación sin introducir claves reales.
- Revisa que el cambio no contenga documentos subidos, registros de usuarios, tokens ni archivos de configuración locales.
- Para cambios de documentación, comprueba los enlaces relativos y la vista previa de Markdown.
