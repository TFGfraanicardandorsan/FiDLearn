package com.fadd.service;

import com.fadd.dto.CreateHorarioTutoriaDTO;
import com.fadd.dto.CreateSolicitudTutoriaDTO;
import com.fadd.dto.HorarioTutoriaDTO;
import com.fadd.dto.SolicitudTutoriaDTO;
import com.fadd.models.HorarioTutoria;
import com.fadd.models.Persona;
import com.fadd.models.SolicitudTutoria;
import com.fadd.repository.AsignaturaRepository;
import com.fadd.repository.HorarioTutoriaRepository;
import com.fadd.repository.PersonaRepository;
import com.fadd.repository.SolicitudTutoriaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TutoriaService {

    private final HorarioTutoriaRepository horarioRepo;
    private final SolicitudTutoriaRepository solicitudRepo;
    private final PersonaRepository personaRepo;
    private final AsignaturaRepository asignaturaRepo;
    private final NotificacionService notificacionService;

    public TutoriaService(HorarioTutoriaRepository horarioRepo,
                          SolicitudTutoriaRepository solicitudRepo,
                          PersonaRepository personaRepo,
                          AsignaturaRepository asignaturaRepo,
                          NotificacionService notificacionService) {
        this.horarioRepo = horarioRepo;
        this.solicitudRepo = solicitudRepo;
        this.personaRepo = personaRepo;
        this.asignaturaRepo = asignaturaRepo;
        this.notificacionService = notificacionService;
    }

    // ===== Horarios =====

    @Transactional
    public HorarioTutoriaDTO crearHorario(CreateHorarioTutoriaDTO dto, String username) {
        var profesor = personaRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Profesor no encontrado"));
        var asignatura = asignaturaRepo.findById(dto.asignaturaId)
                .orElseThrow(() -> new RuntimeException("Asignatura no encontrada"));

        var horario = new HorarioTutoria();
        horario.setTitulo(dto.titulo);
        horario.setDiasSemana(dto.diasSemana);
        horario.setHoraInicio(dto.horaInicio);
        horario.setHoraFin(dto.horaFin);
        horario.setFechaInicio(dto.fechaInicio);
        horario.setFechaFin(dto.fechaFin);
        horario.setDuracionMaximaMinutos(dto.duracionMaximaMinutos);
        horario.setAsignatura(asignatura);
        horario.setProfesor(profesor);

        return toHorarioDTO(horarioRepo.save(horario));
    }

    public List<HorarioTutoriaDTO> getHorariosByAsignatura(Long asignaturaId) {
        return horarioRepo.findByAsignaturaId(asignaturaId).stream()
                .map(this::toHorarioDTO)
                .collect(Collectors.toList());
    }

    public List<HorarioTutoriaDTO> getMisHorarios(String username) {
        var profesor = personaRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Profesor no encontrado"));
        return horarioRepo.findByProfesorId(profesor.getId()).stream()
                .map(this::toHorarioDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteHorario(Long id, String username) {
        var horario = horarioRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Horario de tutoría no encontrado"));
        var usuario = personaRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        boolean isAdmin = usuario.getRole() != null && usuario.getRole().toString().contains("ADMIN");
        if (!horario.getProfesor().getId().equals(usuario.getId()) && !isAdmin) {
            throw new RuntimeException("No tienes permiso para eliminar este horario");
        }
        horarioRepo.delete(horario);
    }

    // ===== Solicitudes =====

    @Transactional
    public SolicitudTutoriaDTO solicitarTutoria(CreateSolicitudTutoriaDTO dto, String username) {
        var estudiante = personaRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Estudiante no encontrado"));
        var horario = horarioRepo.findById(dto.horarioId)
                .orElseThrow(() -> new RuntimeException("Horario de tutoría no encontrado"));

        // Validate: date must fall on one of the correct days of week
        if (!horario.getDiasSemana().contains(dto.fecha.getDayOfWeek())) {
            throw new RuntimeException("La fecha seleccionada no corresponde a los días de la tutoría (" + horario.getDiasSemana() + ")");
        }

        // Validate: date within the horario's date range
        if (dto.fecha.isBefore(horario.getFechaInicio()) || dto.fecha.isAfter(horario.getFechaFin())) {
            throw new RuntimeException("La fecha seleccionada está fuera del período de tutoría");
        }

        // Validate: slot within start/end times
        if (dto.horaInicio.isBefore(horario.getHoraInicio()) || dto.horaFin.isAfter(horario.getHoraFin())) {
            throw new RuntimeException("El horario solicitado está fuera del horario de tutoría disponible");
        }

        // Validate: slot start before slot end
        if (!dto.horaInicio.isBefore(dto.horaFin)) {
            throw new RuntimeException("La hora de inicio debe ser anterior a la hora de fin");
        }

        // Validate: max duration
        if (horario.getDuracionMaximaMinutos() != null) {
            long requestedMinutes = Duration.between(dto.horaInicio, dto.horaFin).toMinutes();
            if (requestedMinutes > horario.getDuracionMaximaMinutos()) {
                throw new RuntimeException("La duración solicitada supera el máximo permitido de " + horario.getDuracionMaximaMinutos() + " minutos");
            }
        }

        // Validate: no overlapping confirmed bookings in the same horario for same date
        var existentes = solicitudRepo.findByHorarioId(horario.getId());
        for (var s : existentes) {
            if (!s.getFecha().equals(dto.fecha)) continue;
            if (s.getEstado() == SolicitudTutoria.Estado.CANCELADA) continue;
            // overlap check
            if (dto.horaInicio.isBefore(s.getHoraFin()) && dto.horaFin.isAfter(s.getHoraInicio())) {
                throw new RuntimeException("Ya existe una solicitud que se solapa con ese horario");
            }
        }

        var solicitud = new SolicitudTutoria();
        solicitud.setFecha(dto.fecha);
        solicitud.setHoraInicio(dto.horaInicio);
        solicitud.setHoraFin(dto.horaFin);
        solicitud.setHorario(horario);
        solicitud.setEstudiante(estudiante);

        solicitud = solicitudRepo.save(solicitud);

        // Notify professor
        String mensajeProfesor = estudiante.getNombreCompleto() + " ha solicitado una tutoría el " +
                dto.fecha + " de " + dto.horaInicio + " a " + dto.horaFin;
        notificacionService.crearNotificacion(horario.getProfesor(),
                "Nueva solicitud de tutoría",
                mensajeProfesor,
                "TUTORIA",
                "/asignaturas/" + horario.getAsignatura().getId());

        // Notify student confirmation of request
        String mensajeEstudiante = "Tu solicitud de tutoría con " + horario.getProfesor().getNombreCompleto() +
                " el " + dto.fecha + " de " + dto.horaInicio + " a " + dto.horaFin + " está PENDIENTE de confirmación";
        notificacionService.crearNotificacion(estudiante,
                "Solicitud de tutoría enviada",
                mensajeEstudiante,
                "TUTORIA",
                "/asignaturas/" + horario.getAsignatura().getId());

        return toSolicitudDTO(solicitud);
    }

    public List<SolicitudTutoriaDTO> getMisSolicitudes(String username) {
        var estudiante = personaRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Estudiante no encontrado"));
        return solicitudRepo.findByEstudianteId(estudiante.getId()).stream()
                .map(this::toSolicitudDTO)
                .collect(Collectors.toList());
    }

    public List<SolicitudTutoriaDTO> getSolicitudesByHorario(Long horarioId) {
        return solicitudRepo.findByHorarioId(horarioId).stream()
                .map(this::toSolicitudDTO)
                .collect(Collectors.toList());
    }

    public List<SolicitudTutoriaDTO> getSolicitudesByAsignatura(Long asignaturaId) {
        return solicitudRepo.findByHorarioAsignaturaId(asignaturaId).stream()
                .map(this::toSolicitudDTO)
                .collect(Collectors.toList());
    }

    public List<SolicitudTutoriaDTO> getSolicitudesByProfesor(String username) {
        var profesor = personaRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Profesor no encontrado"));
        return solicitudRepo.findByHorarioProfesorId(profesor.getId()).stream()
                .map(this::toSolicitudDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public SolicitudTutoriaDTO confirmarSolicitud(Long id, String username) {
        var solicitud = solicitudRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Solicitud no encontrada"));
        var profesor = personaRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        if (!solicitud.getHorario().getProfesor().getId().equals(profesor.getId())) {
            throw new RuntimeException("Solo el profesor puede confirmar la solicitud");
        }

        solicitud.setEstado(SolicitudTutoria.Estado.CONFIRMADA);
        solicitud = solicitudRepo.save(solicitud);

        // Notify student
        var est = solicitud.getEstudiante();
        String msg = "Tu tutoría con " + profesor.getNombreCompleto() + " el " +
                solicitud.getFecha() + " de " + solicitud.getHoraInicio() + " a " + solicitud.getHoraFin() + " ha sido CONFIRMADA";
        notificacionService.crearNotificacion(est, "Tutoría confirmada", msg, "TUTORIA",
                "/asignaturas/" + solicitud.getHorario().getAsignatura().getId());

        return toSolicitudDTO(solicitud);
    }

    @Transactional
    public SolicitudTutoriaDTO cancelarSolicitud(Long id, String username) {
        var solicitud = solicitudRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Solicitud no encontrada"));
        var usuario = personaRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        boolean isProfesor = solicitud.getHorario().getProfesor().getId().equals(usuario.getId());
        boolean isEstudiante = solicitud.getEstudiante().getId().equals(usuario.getId());
        if (!isProfesor && !isEstudiante) {
            throw new RuntimeException("No tienes permiso para cancelar esta solicitud");
        }

        solicitud.setEstado(SolicitudTutoria.Estado.CANCELADA);
        solicitud = solicitudRepo.save(solicitud);

        // Notify the other party
        Persona receptor = isProfesor ? solicitud.getEstudiante() : solicitud.getHorario().getProfesor();
        String cancelador = isProfesor ? "El profesor" : "El estudiante";
        String msg = cancelador + " ha cancelado la tutoría del " + solicitud.getFecha() +
                " de " + solicitud.getHoraInicio() + " a " + solicitud.getHoraFin();
        notificacionService.crearNotificacion(receptor, "Tutoría cancelada", msg, "TUTORIA",
                "/asignaturas/" + solicitud.getHorario().getAsignatura().getId());

        return toSolicitudDTO(solicitud);
    }

    // ===== Mappers =====

    private HorarioTutoriaDTO toHorarioDTO(HorarioTutoria h) {
        var dto = new HorarioTutoriaDTO();
        dto.id = h.getId();
        dto.titulo = h.getTitulo();
        dto.diasSemana = h.getDiasSemana();
        dto.horaInicio = h.getHoraInicio();
        dto.horaFin = h.getHoraFin();
        dto.fechaInicio = h.getFechaInicio();
        dto.fechaFin = h.getFechaFin();
        dto.duracionMaximaMinutos = h.getDuracionMaximaMinutos();
        dto.asignaturaId = h.getAsignatura().getId();
        dto.asignaturaNombre = h.getAsignatura().getNombre();
        dto.profesorId = h.getProfesor().getId();
        dto.profesorNombre = h.getProfesor().getNombreCompleto();
        dto.solicitudes = solicitudRepo.findByHorarioId(h.getId()).stream()
                .map(this::toSolicitudDTO)
                .collect(Collectors.toList());
        return dto;
    }

    private SolicitudTutoriaDTO toSolicitudDTO(SolicitudTutoria s) {
        var dto = new SolicitudTutoriaDTO();
        dto.id = s.getId();
        dto.fecha = s.getFecha();
        dto.horaInicio = s.getHoraInicio();
        dto.horaFin = s.getHoraFin();
        dto.estado = s.getEstado().name();
        dto.horarioId = s.getHorario().getId();
        dto.estudianteId = s.getEstudiante().getId();
        dto.estudianteNombre = s.getEstudiante().getNombreCompleto();
        dto.profesorId = s.getHorario().getProfesor().getId();
        dto.profesorNombre = s.getHorario().getProfesor().getNombreCompleto();
        dto.asignaturaId = s.getHorario().getAsignatura().getId();
        dto.asignaturaNombre = s.getHorario().getAsignatura().getNombre();
        dto.createdAt = s.getCreatedAt();
        return dto;
    }
}
