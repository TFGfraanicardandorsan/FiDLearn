[FiDLearn](README.md) / Seguridad

# Uso responsable de una instancia

La [instalación local](docs/instalacion.md) está pensada para desarrollo. Utiliza datos ficticios y documentos de prueba.

## Antes de abrir el servicio a terceros

- Genera claves distintas para la sesión y las salas. Guarda las claves en el servidor. Las variables `VITE_*` quedan accesibles desde el navegador.
- Revisa qué recursos subidos y métricas deben ser públicos. Mantén documentos privados fuera de las rutas estáticas y autoriza cada descarga en el servidor.
- Configura HTTPS y limita los orígenes permitidos para la API y el chat. Comprueba los permisos con cuentas de roles diferentes.
- Revisa el almacenamiento y la retención de PDF, fragmentos, vectores y registros. Asegúrate de que el destino de Ollama esté autorizado para procesar esos materiales.
- Utiliza una base independiente para las pruebas. Planifica migraciones y copias de seguridad antes de apuntar a datos existentes.

## Comunicar un problema

Si GitHub ofrece la opción **Report a vulnerability** en la pestaña **Security**, úsala para informar de forma privada. Si no está disponible, solicita a los responsables de la organización un canal privado sin publicar detalles técnicos en una incidencia.

Incluye la versión o el commit, el comportamiento observado y el impacto. Sustituye datos personales y credenciales por valores ficticios. Si una clave real se ha compartido por error, revócala y sustitúyela.
