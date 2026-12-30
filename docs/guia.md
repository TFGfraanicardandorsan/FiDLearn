[FiDLearn](../README.md) / Guía de uso

# Recorrer una asignatura

Usa una asignatura de prueba, por ejemplo «Introducción a la programación». El recorrido presupone cuentas con los roles adecuados y una asignatura existente. El ejemplo no viene precargado.

## Preparar una actividad

1. **Administración.** Comprueba las cuentas en `/usuarios` y la asignatura en `/asignaturas`. La pestaña **Estudiantes** permite revisar la matrícula con el rol de administración.
2. **Profesorado.** Entra en la asignatura, publica un enunciado en **Materiales** y avisa en **Novedades**. Un ejemplo sencillo es pedir que se explique la diferencia entre un bucle y una condición.
3. **Profesorado.** Define una tarea y publica los criterios en **Rúbricas**. Dos criterios posibles son la precisión de la explicación y la claridad del ejemplo.
4. **Estudiante.** Revisa **Criterios de evaluación**, abre **Tareas** y realiza la entrega. Para resolver dudas, utiliza **Foro de clase** o solicita una tutoría.
5. **Profesorado y estudiante.** Revisa la entrega desde la cuenta docente y consulta el resultado desde **Mis notas** con la cuenta del estudiante.

## Elegir una actividad de evaluación

| Objetivo | Sección |
| --- | --- |
| Preparar preguntas reutilizables | Bancos de preguntas · `/banks` |
| Hacer una prueba puntuable | Evaluaciones de la asignatura |
| Ensayar sin que cuente para nota | Simulacros |
| Practicar a partir de un documento | [FiDQuest](fidquest.md) · `/fidquest` |
| Revisar la evolución individual | Mi progreso, Mi asistencia y Logros |

## Comunicación

Para una duda compartida usa el foro. Para una conversación inmediata abre `/chat`. Consulta las citas en tutorías y las sesiones por vídeo en `/salas` si Jitsi está configurado.

Si falta una opción, verifica primero el rol y la asignatura seleccionada. Algunas etiquetas cambian entre las vistas docente y estudiantil. Consulta las [pestañas por rol](../frontend/src/features/asignaturas/constants/tabs.ts) y el [mapa de rutas](../frontend/src/app/App.tsx).
