package com.fadd.seguimiento;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

/**
 * Calcula el riesgo de abandono a partir de señales objetivas con reglas
 * explicables: cada regla que se cumple suma puntos y deja un motivo legible.
 * Deliberadamente no usa IA, para que el profesorado pueda entender y
 * cuestionar cada alerta (y fuera del ámbito de "alto riesgo" del Reglamento de IA).
 */
public final class RiesgoCalculator {

    public static final int UMBRAL_ALTO = 50;
    public static final int UMBRAL_MEDIO = 25;

    /** Los motivos se leen en español: "4,2" y no "4.2". */
    private static final Locale ES = Locale.forLanguageTag("es-ES");

    private RiesgoCalculator() {
    }

    public enum Nivel { BAJO, MEDIO, ALTO }

    public enum Severidad { BAJA, MEDIA, ALTA }

    /**
     * Señales de un alumno en una asignatura.
     *
     * @param clasesEvaluables   clases registradas sin contar las faltas justificadas
     * @param clasesAsistidas    presentes + tardanzas
     * @param tareasVencidas     tareas evaluables cuyo plazo ya terminó
     * @param vencidasSinEntregar de ellas, cuántas no ha entregado
     * @param entregasTardias    entregas hechas después del plazo
     * @param notaMedia          media sobre 10 de las entregas calificadas (null si no hay)
     * @param notaReciente       media de las 3 últimas calificaciones (null si hay menos de 4)
     * @param notaAnterior       media de las calificaciones previas a esas 3
     * @param diasSinActividad   días desde su último acceso o entrega (null si nunca)
     */
    public record Senales(long clasesEvaluables, long clasesAsistidas, int tareasVencidas, int vencidasSinEntregar,
                          int entregasTardias, Double notaMedia, Double notaReciente, Double notaAnterior,
                          Long diasSinActividad) {

        public Double porcentajeAsistencia() {
            return clasesEvaluables > 0 ? clasesAsistidas * 100.0 / clasesEvaluables : null;
        }
    }

    public record Motivo(String texto, Severidad severidad) {
    }

    public record Evaluacion(Nivel nivel, int puntuacion, List<Motivo> motivos) {
    }

    public static Evaluacion evaluar(Senales s, AlertaConfig c) {
        List<Motivo> motivos = new ArrayList<>();
        int puntos = 0;

        // Asistencia
        Double asistencia = s.porcentajeAsistencia();
        if (asistencia != null && s.clasesEvaluables() >= c.getMinClases()) {
            if (asistencia < c.getAsistenciaCritica()) {
                puntos += 35;
                motivos.add(new Motivo(String.format(ES, "Asistencia del %.0f %% (mínimo recomendado %.0f %%)",
                        asistencia, c.getAsistenciaAviso()), Severidad.ALTA));
            } else if (asistencia < c.getAsistenciaAviso()) {
                puntos += 15;
                motivos.add(new Motivo(String.format(ES, "Asistencia del %.0f %% (mínimo recomendado %.0f %%)",
                        asistencia, c.getAsistenciaAviso()), Severidad.MEDIA));
            }
        }

        // Entregas vencidas sin presentar
        if (s.vencidasSinEntregar() >= c.getVencidasCritico()) {
            puntos += 35;
            motivos.add(new Motivo(s.vencidasSinEntregar() + " de " + s.tareasVencidas()
                    + " tareas vencidas sin entregar", Severidad.ALTA));
        } else if (s.vencidasSinEntregar() >= c.getVencidasAviso() && s.vencidasSinEntregar() > 0) {
            puntos += 15;
            motivos.add(new Motivo(s.vencidasSinEntregar() + " de " + s.tareasVencidas()
                    + (s.vencidasSinEntregar() == 1 ? " tarea vencida sin entregar" : " tareas vencidas sin entregar"),
                    Severidad.MEDIA));
        }

        // Entregas fuera de plazo
        if (s.entregasTardias() >= 2) {
            puntos += 5;
            motivos.add(new Motivo(s.entregasTardias() + " entregas fuera de plazo", Severidad.BAJA));
        }

        // Rendimiento
        if (s.notaMedia() != null && s.notaMedia() < c.getNotaAprobado()) {
            puntos += 25;
            motivos.add(new Motivo(String.format(ES, "Nota media de %.1f (aprobado: %.1f)",
                    s.notaMedia(), c.getNotaAprobado()), Severidad.ALTA));
        }
        if (s.notaReciente() != null && s.notaAnterior() != null
                && s.notaAnterior() - s.notaReciente() >= c.getCaidaNota()) {
            puntos += 10;
            motivos.add(new Motivo(String.format(ES, "Las notas bajan: de %.1f a %.1f en las últimas entregas",
                    s.notaAnterior(), s.notaReciente()), Severidad.MEDIA));
        }

        // Inactividad
        if (s.diasSinActividad() == null) {
            puntos += 10;
            motivos.add(new Motivo("No ha accedido nunca a la plataforma", Severidad.MEDIA));
        } else if (s.diasSinActividad() >= c.getDiasInactividadCritico()) {
            puntos += 25;
            motivos.add(new Motivo("Sin actividad desde hace " + s.diasSinActividad() + " días", Severidad.ALTA));
        } else if (s.diasSinActividad() >= c.getDiasInactividadAviso()) {
            puntos += 10;
            motivos.add(new Motivo("Sin actividad desde hace " + s.diasSinActividad() + " días", Severidad.MEDIA));
        }

        int puntuacion = Math.min(100, puntos);
        Nivel nivel = puntuacion >= UMBRAL_ALTO ? Nivel.ALTO : puntuacion >= UMBRAL_MEDIO ? Nivel.MEDIO : Nivel.BAJO;
        motivos.sort(Comparator.comparing(Motivo::severidad).reversed());
        return new Evaluacion(nivel, puntuacion, motivos);
    }
}
