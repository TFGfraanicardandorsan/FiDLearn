package com.fadd.seguimiento;

import com.fadd.models.Asignatura;
import com.fadd.models.Asistencia;
import com.fadd.models.Entrega;
import com.fadd.models.Persona;
import com.fadd.models.Tarea;
import com.fadd.models.Usuarios;
import com.fadd.repository.AsignaturaRepository;
import com.fadd.repository.AsistenciaRepository;
import com.fadd.repository.AuditLogRepository;
import com.fadd.repository.PersonaRepository;
import com.fadd.repository.TareaRepository;
import com.fadd.seguimiento.RiesgoCalculator.Evaluacion;
import com.fadd.seguimiento.RiesgoCalculator.Nivel;
import com.fadd.seguimiento.RiesgoCalculator.Senales;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.OptionalDouble;
import java.util.stream.Collectors;

/**
 * Alerta temprana de abandono y panel de indicadores académicos.
 * Solo accede el profesorado de cada asignatura y la administración.
 */
@Service
public class SeguimientoService {

    private final AsignaturaRepository asignaturaRepository;
    private final TareaRepository tareaRepository;
    private final AsistenciaRepository asistenciaRepository;
    private final AuditLogRepository auditLogRepository;
    private final PersonaRepository personaRepository;
    private final AlertaConfigRepository configRepository;
    private final Clock clock;

    @Autowired
    public SeguimientoService(AsignaturaRepository asignaturaRepository, TareaRepository tareaRepository,
                              AsistenciaRepository asistenciaRepository, AuditLogRepository auditLogRepository,
                              PersonaRepository personaRepository, AlertaConfigRepository configRepository) {
        this(asignaturaRepository, tareaRepository, asistenciaRepository, auditLogRepository, personaRepository,
                configRepository, Clock.systemDefaultZone());
    }

    SeguimientoService(AsignaturaRepository asignaturaRepository, TareaRepository tareaRepository,
                       AsistenciaRepository asistenciaRepository, AuditLogRepository auditLogRepository,
                       PersonaRepository personaRepository, AlertaConfigRepository configRepository, Clock clock) {
        this.asignaturaRepository = asignaturaRepository;
        this.tareaRepository = tareaRepository;
        this.asistenciaRepository = asistenciaRepository;
        this.auditLogRepository = auditLogRepository;
        this.personaRepository = personaRepository;
        this.configRepository = configRepository;
        this.clock = clock;
    }

    // ===== DTOs =====

    public record MotivoDTO(String texto, RiesgoCalculator.Severidad severidad) {
    }

    public record RiesgoAlumnoDTO(Long estudianteId, String nombre, String apellido, String email,
                                  Long asignaturaId, String asignaturaNombre, String asignaturaSiglas,
                                  Nivel nivel, int puntuacion, List<MotivoDTO> motivos,
                                  Double porcentajeAsistencia, int tareasVencidas, int vencidasSinEntregar,
                                  Double notaMedia, Long diasSinActividad) {
    }

    public record IndicadorAsignaturaDTO(Long asignaturaId, String nombre, String siglas, String gradoNombre,
                                         int estudiantes, Double asistenciaMedia, Double tasaEntrega,
                                         Double notaMedia, int riesgoAlto, int riesgoMedio) {
    }

    public record ResumenDTO(List<IndicadorAsignaturaDTO> indicadores, List<RiesgoAlumnoDTO> alumnosEnRiesgo,
                             int totalEstudiantes, int totalRiesgoAlto, int totalRiesgoMedio) {
    }

    // ===== Consultas =====

    /** Riesgo de todos los estudiantes de una asignatura, de mayor a menor. */
    @Transactional(readOnly = true)
    public List<RiesgoAlumnoDTO> porAsignatura(Long asignaturaId, String username) {
        Asignatura asignatura = asignaturaRepository.findById(asignaturaId)
                .orElseThrow(() -> new RuntimeException("Asignatura no encontrada"));
        Persona usuario = getPersona(username);
        if (!puedeVer(usuario, asignatura)) {
            throw new AccessDeniedException("Solo el profesorado de la asignatura puede ver el seguimiento");
        }
        return evaluarAsignatura(asignatura, getConfig(), ultimoAccesoPorUsuario());
    }

    /** Resumen de las asignaturas que imparte el usuario (todas si es administrador). */
    @Transactional(readOnly = true)
    public ResumenDTO resumen(String username) {
        Persona usuario = getPersona(username);
        Collection<Asignatura> asignaturas = asignaturasVisibles(usuario);
        AlertaConfig config = getConfig();
        Map<String, LocalDateTime> accesos = ultimoAccesoPorUsuario();

        List<IndicadorAsignaturaDTO> indicadores = new ArrayList<>();
        List<RiesgoAlumnoDTO> enRiesgo = new ArrayList<>();
        for (Asignatura a : asignaturas) {
            List<RiesgoAlumnoDTO> alumnos = evaluarAsignatura(a, config, accesos);
            indicadores.add(indicador(a, alumnos));
            alumnos.stream().filter(r -> r.nivel() != Nivel.BAJO).forEach(enRiesgo::add);
        }
        enRiesgo.sort(Comparator.comparingInt(RiesgoAlumnoDTO::puntuacion).reversed());
        indicadores.sort(Comparator.comparingInt(IndicadorAsignaturaDTO::riesgoAlto).reversed()
                .thenComparing(IndicadorAsignaturaDTO::nombre, String.CASE_INSENSITIVE_ORDER));

        int totalEstudiantes = (int) asignaturas.stream().flatMap(a -> a.getEstudiantes().stream())
                .map(Persona::getId).distinct().count();
        return new ResumenDTO(indicadores, enRiesgo, totalEstudiantes,
                (int) enRiesgo.stream().filter(r -> r.nivel() == Nivel.ALTO).count(),
                (int) enRiesgo.stream().filter(r -> r.nivel() == Nivel.MEDIO).count());
    }

    /** Indicadores en CSV (separador ';' y BOM para que Excel lo abra bien en español). */
    @Transactional(readOnly = true)
    public String indicadoresCsv(String username) {
        ResumenDTO resumen = resumen(username);
        StringBuilder sb = new StringBuilder("﻿");
        sb.append("Asignatura;Siglas;Grado;Estudiantes;Asistencia media (%);Entregas a tiempo o tarde (%);Nota media;Riesgo alto;Riesgo medio\n");
        for (IndicadorAsignaturaDTO i : resumen.indicadores()) {
            sb.append(csv(i.nombre())).append(';').append(csv(i.siglas())).append(';').append(csv(i.gradoNombre())).append(';')
              .append(i.estudiantes()).append(';').append(num(i.asistenciaMedia())).append(';')
              .append(num(i.tasaEntrega())).append(';').append(num(i.notaMedia())).append(';')
              .append(i.riesgoAlto()).append(';').append(i.riesgoMedio()).append('\n');
        }
        return sb.toString();
    }

    // ===== Configuración =====

    @Transactional(readOnly = true)
    public AlertaConfig getConfig() {
        return configRepository.findFirstByOrderByIdAsc().orElseGet(AlertaConfig::new);
    }

    @Transactional
    public AlertaConfig guardarConfig(AlertaConfig cambios) {
        validar(cambios);
        AlertaConfig config = configRepository.findFirstByOrderByIdAsc().orElseGet(AlertaConfig::new);
        config.setAsistenciaAviso(cambios.getAsistenciaAviso());
        config.setAsistenciaCritica(cambios.getAsistenciaCritica());
        config.setMinClases(cambios.getMinClases());
        config.setVencidasAviso(cambios.getVencidasAviso());
        config.setVencidasCritico(cambios.getVencidasCritico());
        config.setNotaAprobado(cambios.getNotaAprobado());
        config.setCaidaNota(cambios.getCaidaNota());
        config.setDiasInactividadAviso(cambios.getDiasInactividadAviso());
        config.setDiasInactividadCritico(cambios.getDiasInactividadCritico());
        config.setAvisoSemanal(cambios.isAvisoSemanal());
        return configRepository.save(config);
    }

    static void validar(AlertaConfig c) {
        List<String> errores = new ArrayList<>();
        if (c.getAsistenciaCritica() < 0 || c.getAsistenciaAviso() > 100 || c.getAsistenciaCritica() > c.getAsistenciaAviso())
            errores.add("la asistencia crítica debe estar entre 0 y la de aviso (máx. 100)");
        if (c.getVencidasAviso() < 1 || c.getVencidasCritico() < c.getVencidasAviso())
            errores.add("las tareas vencidas críticas deben ser al menos las de aviso (mín. 1)");
        if (c.getDiasInactividadAviso() < 1 || c.getDiasInactividadCritico() < c.getDiasInactividadAviso())
            errores.add("los días de inactividad críticos deben ser al menos los de aviso (mín. 1)");
        if (c.getNotaAprobado() < 0 || c.getNotaAprobado() > 10) errores.add("la nota de aprobado debe estar entre 0 y 10");
        if (c.getCaidaNota() <= 0 || c.getCaidaNota() > 10) errores.add("la caída de nota debe estar entre 0 y 10");
        if (c.getMinClases() < 1) errores.add("el mínimo de clases debe ser al menos 1");
        if (!errores.isEmpty()) throw new IllegalArgumentException("Error de validación: " + String.join("; ", errores));
    }

    // ===== Cálculo =====

    List<RiesgoAlumnoDTO> evaluarAsignatura(Asignatura asignatura, AlertaConfig config, Map<String, LocalDateTime> accesos) {
        LocalDateTime ahora = LocalDateTime.now(clock);
        List<Tarea> tareas = tareaRepository.findByAsignaturaId(asignatura.getId()).stream()
                .filter(t -> t.getTipoTarea() != Tarea.TipoTarea.SIMULACRO) // los simulacros no cuentan
                .toList();
        Map<Long, List<Asistencia>> asistencias = asistenciaRepository.findByAsignaturaIdOrderByFechaDesc(asignatura.getId())
                .stream().collect(Collectors.groupingBy(a -> a.getEstudiante().getId()));

        List<RiesgoAlumnoDTO> resultado = new ArrayList<>();
        for (Persona alumno : asignatura.getEstudiantes()) {
            Senales senales = senales(alumno, tareas, asistencias.getOrDefault(alumno.getId(), List.of()),
                    accesos.get(alumno.getUsername()), ahora);
            Evaluacion ev = RiesgoCalculator.evaluar(senales, config);
            resultado.add(new RiesgoAlumnoDTO(alumno.getId(), alumno.getNombre(), alumno.getApellido(), alumno.getEmail(),
                    asignatura.getId(), asignatura.getNombre(), asignatura.getSiglas(), ev.nivel(), ev.puntuacion(),
                    ev.motivos().stream().map(m -> new MotivoDTO(m.texto(), m.severidad())).toList(),
                    redondear(senales.porcentajeAsistencia()), senales.tareasVencidas(), senales.vencidasSinEntregar(),
                    redondear(senales.notaMedia()), senales.diasSinActividad()));
        }
        resultado.sort(Comparator.comparingInt(RiesgoAlumnoDTO::puntuacion).reversed()
                .thenComparing(RiesgoAlumnoDTO::apellido, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)));
        return resultado;
    }

    static Senales senales(Persona alumno, List<Tarea> tareas, List<Asistencia> asistencias,
                           LocalDateTime ultimoAcceso, LocalDateTime ahora) {
        long evaluables = asistencias.stream().filter(a -> a.getEstado() != Asistencia.EstadoAsistencia.JUSTIFICADO).count();
        long asistidas = asistencias.stream().filter(a -> a.getEstado() == Asistencia.EstadoAsistencia.PRESENTE
                || a.getEstado() == Asistencia.EstadoAsistencia.TARDANZA).count();

        int vencidas = 0, sinEntregar = 0, tardias = 0;
        LocalDateTime ultimaEntrega = null;
        List<Entrega> calificadas = new ArrayList<>();
        Map<Long, Double> maximos = new HashMap<>();
        for (Tarea t : tareas) {
            Entrega propia = t.getEntregas() == null ? null : t.getEntregas().stream()
                    .filter(e -> e.getEstudiante() != null && alumno.getId().equals(e.getEstudiante().getId()))
                    .findFirst().orElse(null);
            boolean vencida = t.getFechaEntrega() != null && t.getFechaEntrega().isBefore(ahora);
            if (vencida) {
                vencidas++;
                if (propia == null) sinEntregar++;
            }
            if (propia != null) {
                if (t.getFechaEntrega() != null && propia.getFechaEntrega() != null
                        && propia.getFechaEntrega().isAfter(t.getFechaEntrega())) tardias++;
                if (propia.getFechaEntrega() != null && (ultimaEntrega == null || propia.getFechaEntrega().isAfter(ultimaEntrega)))
                    ultimaEntrega = propia.getFechaEntrega();
                if (propia.getCalificacion() != null) {
                    calificadas.add(propia);
                    maximos.put(propia.getId(), t.getPuntuacionMaxima());
                }
            }
        }

        // Notas sobre 10, en orden cronológico
        List<Double> notas = calificadas.stream()
                .sorted(Comparator.comparing(Entrega::getFechaEntrega, Comparator.nullsFirst(Comparator.naturalOrder())))
                .map(e -> sobreDiez(e.getCalificacion(), maximos.get(e.getId())))
                .toList();
        Double media = media(notas);
        Double reciente = null, anterior = null;
        if (notas.size() >= 4) {
            reciente = media(notas.subList(notas.size() - 3, notas.size()));
            anterior = media(notas.subList(0, notas.size() - 3));
        }

        LocalDateTime ultimaActividad = ultimoAcceso;
        if (ultimaEntrega != null && (ultimaActividad == null || ultimaEntrega.isAfter(ultimaActividad))) ultimaActividad = ultimaEntrega;
        Long dias = ultimaActividad == null ? null : Math.max(0, ChronoUnit.DAYS.between(ultimaActividad, ahora));

        return new Senales(evaluables, asistidas, vencidas, sinEntregar, tardias, media, reciente, anterior, dias);
    }

    private static IndicadorAsignaturaDTO indicador(Asignatura a, List<RiesgoAlumnoDTO> alumnos) {
        OptionalDouble asistencia = alumnos.stream().filter(r -> r.porcentajeAsistencia() != null)
                .mapToDouble(RiesgoAlumnoDTO::porcentajeAsistencia).average();
        OptionalDouble nota = alumnos.stream().filter(r -> r.notaMedia() != null).mapToDouble(RiesgoAlumnoDTO::notaMedia).average();
        int vencidas = alumnos.stream().mapToInt(RiesgoAlumnoDTO::tareasVencidas).sum();
        int sinEntregar = alumnos.stream().mapToInt(RiesgoAlumnoDTO::vencidasSinEntregar).sum();
        Double tasaEntrega = vencidas > 0 ? (vencidas - sinEntregar) * 100.0 / vencidas : null;
        return new IndicadorAsignaturaDTO(a.getId(), a.getNombre(), a.getSiglas(),
                a.getGrado() != null ? a.getGrado().getNombre() : null, alumnos.size(),
                asistencia.isPresent() ? redondear(asistencia.getAsDouble()) : null, redondear(tasaEntrega),
                nota.isPresent() ? redondear(nota.getAsDouble()) : null,
                (int) alumnos.stream().filter(r -> r.nivel() == Nivel.ALTO).count(),
                (int) alumnos.stream().filter(r -> r.nivel() == Nivel.MEDIO).count());
    }

    // ===== Helpers =====

    Collection<Asignatura> asignaturasVisibles(Persona usuario) {
        if (usuario.getRole() == Usuarios.Role.ROLE_ADMIN) return asignaturaRepository.findAll();
        if (usuario.getRole() == Usuarios.Role.ROLE_PROFESOR) return usuario.getAsignaturasComoProfesor();
        throw new AccessDeniedException("El seguimiento es solo para profesorado y administración");
    }

    private static boolean puedeVer(Persona usuario, Asignatura asignatura) {
        if (usuario.getRole() == Usuarios.Role.ROLE_ADMIN) return true;
        return usuario.getRole() == Usuarios.Role.ROLE_PROFESOR
                && asignatura.getProfesores().stream().anyMatch(p -> p.getId().equals(usuario.getId()));
    }

    private Persona getPersona(String username) {
        return personaRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
    }

    Map<String, LocalDateTime> ultimoAccesoPorUsuario() {
        Map<String, LocalDateTime> map = new HashMap<>();
        for (Object[] row : auditLogRepository.findUltimoAccesoPorUsuario()) {
            map.put((String) row[0], (LocalDateTime) row[1]);
        }
        return map;
    }

    private static double sobreDiez(Double calificacion, Double maximo) {
        double max = maximo == null || maximo <= 0 ? 10.0 : maximo;
        return Math.max(0, Math.min(10, calificacion * 10.0 / max));
    }

    private static Double media(List<Double> valores) {
        return valores.isEmpty() ? null : valores.stream().mapToDouble(Double::doubleValue).average().orElse(0);
    }

    private static Double redondear(Double v) {
        return v == null ? null : Math.round(v * 10.0) / 10.0;
    }

    private static String num(Double v) {
        return v == null ? "" : String.valueOf(v).replace('.', ',');
    }

    private static String csv(String v) {
        if (v == null) return "";
        String s = v.replace("\"", "\"\"");
        // Evita inyección de fórmulas al abrir el CSV en Excel
        if (!s.isEmpty() && "=+-@".indexOf(s.charAt(0)) >= 0) s = "'" + s;
        return s.contains(";") || s.contains("\n") || s.contains("\"") ? "\"" + s + "\"" : s;
    }
}
