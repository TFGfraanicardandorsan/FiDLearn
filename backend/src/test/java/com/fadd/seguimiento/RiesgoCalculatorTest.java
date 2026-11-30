package com.fadd.seguimiento;

import com.fadd.models.Asistencia;
import com.fadd.models.Entrega;
import com.fadd.models.Persona;
import com.fadd.models.Tarea;
import com.fadd.seguimiento.RiesgoCalculator.Evaluacion;
import com.fadd.seguimiento.RiesgoCalculator.Nivel;
import com.fadd.seguimiento.RiesgoCalculator.Senales;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class RiesgoCalculatorTest {

    private final AlertaConfig config = new AlertaConfig(); // valores por defecto

    private static Senales senales(long clases, long asistidas, int vencidas, int sinEntregar, Double nota, Long dias) {
        return new Senales(clases, asistidas, vencidas, sinEntregar, 0, nota, null, null, dias);
    }

    @Test
    void alumnoAlDiaNoGeneraAlertas() {
        Evaluacion ev = RiesgoCalculator.evaluar(senales(10, 10, 4, 0, 8.0, 1L), config);
        assertEquals(Nivel.BAJO, ev.nivel());
        assertEquals(0, ev.puntuacion());
        assertTrue(ev.motivos().isEmpty());
    }

    @Test
    void faltasYEntregasPendientesSonRiesgoAlto() {
        Evaluacion ev = RiesgoCalculator.evaluar(senales(10, 5, 5, 3, null, 2L), config);
        assertEquals(Nivel.ALTO, ev.nivel());
        assertEquals(70, ev.puntuacion());
        assertEquals("Asistencia del 50 % (mínimo recomendado 80 %)", ev.motivos().get(0).texto());
        assertTrue(ev.motivos().stream().anyMatch(m -> m.texto().equals("3 de 5 tareas vencidas sin entregar")));
    }

    @Test
    void unaSolaSenalModeradaEsRiesgoBajoYDosSonMedio() {
        // 70 % de asistencia (aviso, 15) + 1 tarea pendiente (aviso, 15) = 30 puntos
        Evaluacion ev = RiesgoCalculator.evaluar(senales(10, 7, 3, 1, 7.0, 1L), config);
        assertEquals(30, ev.puntuacion());
        assertEquals(Nivel.MEDIO, ev.nivel());
        assertEquals(Nivel.BAJO, RiesgoCalculator.evaluar(senales(10, 7, 3, 0, 7.0, 1L), config).nivel());
    }

    @Test
    void noSeValoraLaAsistenciaConPocasClases() {
        Evaluacion ev = RiesgoCalculator.evaluar(senales(2, 0, 0, 0, null, 1L), config);
        assertEquals(0, ev.puntuacion(), "con 2 clases registradas aún no hay datos suficientes");
    }

    @Test
    void notaSuspensaCaidaEInactividad() {
        Senales s = new Senales(0, 0, 0, 0, 0, 4.2, 3.0, 6.0, 25L);
        Evaluacion ev = RiesgoCalculator.evaluar(s, config);
        assertEquals(60, ev.puntuacion()); // 25 suspenso + 10 caída + 25 inactividad
        assertEquals(Nivel.ALTO, ev.nivel());
        assertTrue(ev.motivos().stream().anyMatch(m -> m.texto().equals("Las notas bajan: de 6,0 a 3,0 en las últimas entregas")));
        assertTrue(ev.motivos().stream().anyMatch(m -> m.texto().equals("Sin actividad desde hace 25 días")));
    }

    @Test
    void losUmbralesSonConfigurables() {
        AlertaConfig estricta = new AlertaConfig();
        estricta.setAsistenciaAviso(95);
        estricta.setAsistenciaCritica(90);
        Evaluacion ev = RiesgoCalculator.evaluar(senales(10, 9, 0, 0, null, 1L), estricta);
        assertEquals(15, ev.puntuacion(), "90 % ya es aviso con la configuración estricta");
    }

    @Test
    void lasSenalesSeExtraenDeTareasEntregasYAsistencia() {
        LocalDateTime ahora = LocalDateTime.of(2026, 11, 30, 12, 0);
        Persona ana = new Persona();
        ana.setId(1L);
        Persona otro = new Persona();
        otro.setId(2L);

        List<Tarea> tareas = new ArrayList<>();
        tareas.add(tarea(ahora.minusDays(20), 10.0, entrega(ana, ahora.minusDays(21), 8.0)));          // a tiempo, 8
        tareas.add(tarea(ahora.minusDays(10), 20.0, entrega(ana, ahora.minusDays(9), 10.0)));          // tarde, 10/20 = 5
        tareas.add(tarea(ahora.minusDays(5), 10.0, entrega(otro, ahora.minusDays(6), 9.0)));           // Ana no la entregó
        tareas.add(tarea(ahora.plusDays(5), 10.0));                                                    // aún no vence

        List<Asistencia> asistencias = List.of(
                asistencia(ana, Asistencia.EstadoAsistencia.PRESENTE),
                asistencia(ana, Asistencia.EstadoAsistencia.TARDANZA),
                asistencia(ana, Asistencia.EstadoAsistencia.AUSENTE),
                asistencia(ana, Asistencia.EstadoAsistencia.JUSTIFICADO));

        Senales s = SeguimientoService.senales(ana, tareas, asistencias, ahora.minusDays(12), ahora);
        assertEquals(3, s.clasesEvaluables(), "la falta justificada no cuenta");
        assertEquals(2, s.clasesAsistidas(), "la tardanza cuenta como asistencia");
        assertEquals(3, s.tareasVencidas());
        assertEquals(1, s.vencidasSinEntregar());
        assertEquals(1, s.entregasTardias());
        assertEquals(6.5, s.notaMedia(), 0.001, "media de 8 y 5 (nota normalizada sobre 10)");
        assertEquals(9L, s.diasSinActividad(), "la última entrega es más reciente que el último login");
    }

    private static Tarea tarea(LocalDateTime plazo, double maximo, Entrega... entregas) {
        Tarea t = new Tarea();
        t.setFechaEntrega(plazo);
        t.setPuntuacionMaxima(maximo);
        long id = 100;
        for (Entrega e : entregas) {
            e.setId(id++ + System.identityHashCode(t));
            e.setTarea(t);
            t.getEntregas().add(e);
        }
        return t;
    }

    private static Entrega entrega(Persona p, LocalDateTime fecha, Double nota) {
        Entrega e = new Entrega();
        e.setEstudiante(p);
        e.setFechaEntrega(fecha);
        e.setCalificacion(nota);
        return e;
    }

    private static Asistencia asistencia(Persona p, Asistencia.EstadoAsistencia estado) {
        Asistencia a = new Asistencia();
        a.setEstudiante(p);
        a.setEstado(estado);
        return a;
    }
}
