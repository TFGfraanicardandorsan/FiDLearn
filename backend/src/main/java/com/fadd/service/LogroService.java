package com.fadd.service;

import com.fadd.models.Asignatura;
import com.fadd.models.Logro;
import com.fadd.models.Persona;
import com.fadd.dto.LogroDTO;
import com.fadd.repository.AsignaturaRepository;
import com.fadd.repository.LogroRepository;
import com.fadd.repository.PersonaRepository;
import com.fadd.repository.PersonaLogroRepository;
import com.fadd.security.InputSanitizer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.Set;
import java.util.Map;
import java.time.LocalDateTime;
import java.util.stream.Collectors;

@Service
public class LogroService {

    private static final Logger log = LoggerFactory.getLogger(LogroService.class);

    private final LogroRepository logroRepository;
    private final PersonaRepository personaRepository;
    private final PersonaLogroRepository personaLogroRepository;
    private final NotificacionService notificacionService;
    private final AsignaturaRepository asignaturaRepository;

    @Autowired
    private NotificationService notificationService;

    public LogroService(LogroRepository logroRepository,
                        PersonaRepository personaRepository,
                        PersonaLogroRepository personaLogroRepository,
                        NotificacionService notificacionService,
                        AsignaturaRepository asignaturaRepository) {
        this.logroRepository = logroRepository;
        this.personaRepository = personaRepository;
        this.personaLogroRepository = personaLogroRepository;
        this.notificacionService = notificacionService;
        this.asignaturaRepository = asignaturaRepository;
    }

    public List<LogroDTO> getAllLogros(Long userId) {
        Persona persona = personaRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        Set<Long> obtenidosIds = persona.getPersonaLogros().stream()
            .map(pl -> pl.getLogro().getId()).collect(Collectors.toSet());
        Map<Long, LocalDateTime> fechas = persona.getPersonaLogros().stream()
            .collect(Collectors.toMap(pl -> pl.getLogro().getId(), pl -> pl.getObtenidoAt()));

        return logroRepository.findAll().stream()
            .map(logro -> {
                LogroDTO dto = toDTO(logro);
                boolean obt = obtenidosIds.contains(logro.getId());
                dto.setObtenido(obt);
                if (obt) dto.setFechaObtenido(fechas.get(logro.getId()));
                return dto;
            })
            .collect(Collectors.toList());
    }

    public List<LogroDTO> getLogrosObtenidos(Long userId) {
        Persona persona = personaRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        return persona.getPersonaLogros().stream()
            .map(pl -> {
                LogroDTO dto = toDTO(pl.getLogro());
                dto.setObtenido(true);
                dto.setFechaObtenido(pl.getObtenidoAt());
                return dto;
            })
            .collect(Collectors.toList());
    }

    public List<LogroDTO> getLogrosByAsignatura(Long userId, Long asignaturaId) {
        Persona persona = personaRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        Set<Long> obtenidosIds = persona.getPersonaLogros().stream()
            .map(pl -> pl.getLogro().getId()).collect(Collectors.toSet());
        Map<Long, LocalDateTime> fechas = persona.getPersonaLogros().stream()
            .collect(Collectors.toMap(pl -> pl.getLogro().getId(), pl -> pl.getObtenidoAt()));

        return logroRepository.findByAsignaturaId(asignaturaId).stream()
            .map(logro -> {
                LogroDTO dto = toDTO(logro);
                boolean obt = obtenidosIds.contains(logro.getId());
                dto.setObtenido(obt);
                if (obt) dto.setFechaObtenido(fechas.get(logro.getId()));
                return dto;
            })
            .collect(Collectors.toList());
    }

    public List<LogroDTO> getLogrosGenerales(Long userId) {
        Persona persona = personaRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        Set<Long> obtenidosIds = persona.getPersonaLogros().stream()
            .map(pl -> pl.getLogro().getId()).collect(Collectors.toSet());
        Map<Long, LocalDateTime> fechas = persona.getPersonaLogros().stream()
            .collect(Collectors.toMap(pl -> pl.getLogro().getId(), pl -> pl.getObtenidoAt()));

        return logroRepository.findByAsignaturaIdIsNull().stream()
            .map(logro -> {
                LogroDTO dto = toDTO(logro);
                boolean obt = obtenidosIds.contains(logro.getId());
                dto.setObtenido(obt);
                if (obt) dto.setFechaObtenido(fechas.get(logro.getId()));
                return dto;
            })
            .collect(Collectors.toList());
    }

    @Transactional
    public void otorgarLogro(Long userId, String codigoLogro) {
        Persona persona = personaRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        Logro logro = logroRepository.findByCodigo(codigoLogro)
            .orElseThrow(() -> new RuntimeException("Logro no encontrado: " + codigoLogro));
        boolean exists = personaLogroRepository.existsByPersonaIdAndLogroId(persona.getId(), logro.getId());
        if (!exists) {
            com.fadd.models.PersonaLogro pl = new com.fadd.models.PersonaLogro(persona, logro);
            // persist the join entity directly to avoid race conditions / duplicate PK
            personaLogroRepository.save(pl);

            notificacionService.crearNotificaciones(
                java.util.Collections.singletonList(persona),
                "¡Logro desbloqueado! " + logro.getIcono(),
                logro.getNombre() + ": " + logro.getDescripcion(),
                "LOGRO",
                "/logros"
            );
            log.info("Logro '{}' otorgado a {}", codigoLogro, persona.getUsername());
        }
    }

    @Transactional
    public void verificarLogros(Long userId) {
        Persona persona = personaRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        // Check for first submission
        long totalEntregas = persona.getAsignaturasInscritas().stream()
            .flatMap(a -> a.getGrupos().stream())
            .count(); // simplified - just check if they have any activity

        // Simple achievement checks
        if (!tieneLogro(persona, "PRIMERA_ENTREGA")) {
            // This will be triggered from EntregaService when a submission is made
        }
    }

    private boolean tieneLogro(Persona persona, String codigo) {
        return persona.getPersonaLogros().stream()
            .anyMatch(pl -> pl.getLogro().getCodigo().equals(codigo));
    }

    public LogroDTO crearLogro(LogroDTO dto) {
        Logro logro = new Logro();
        logro.setCodigo(InputSanitizer.sanitize(dto.getCodigo()));
        logro.setNombre(InputSanitizer.sanitize(dto.getNombre()));
        logro.setDescripcion(InputSanitizer.sanitize(dto.getDescripcion()));
        logro.setIcono(InputSanitizer.sanitize(dto.getIcono()));
        logro.setCategoria(Logro.CategoriaLogro.valueOf(dto.getCategoria()));
        logro.setValorObjetivo(dto.getValorObjetivo());
        
        if (dto.getAsignaturaId() != null) {
            Asignatura asig = asignaturaRepository.findById(dto.getAsignaturaId())
                .orElseThrow(() -> new RuntimeException("Asignatura no encontrada"));
            logro.setAsignatura(asig);
        }
        
        return toDTO(logroRepository.save(logro));
    }

    private LogroDTO toDTO(Logro l) {
        LogroDTO dto = new LogroDTO();
        dto.setId(l.getId());
        dto.setCodigo(l.getCodigo());
        dto.setNombre(l.getNombre());
        dto.setDescripcion(l.getDescripcion());
        dto.setIcono(l.getIcono());
        dto.setCategoria(l.getCategoria().name());
        dto.setValorObjetivo(l.getValorObjetivo());
        if (l.getAsignatura() != null) {
            dto.setAsignaturaId(l.getAsignatura().getId());
            dto.setAsignaturaNombre(l.getAsignatura().getNombre());
        }
        return dto;
    }

    public void asignarLogro(Long userId, Long logroId) {
        Persona persona = personaRepository.findById(userId != null ? userId : 0L)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        Logro logro = logroRepository.findById(logroId != null ? logroId : 0L)
            .orElseThrow(() -> new RuntimeException("Logro no encontrado"));
        boolean exists = personaLogroRepository.existsByPersonaIdAndLogroId(persona.getId(), logro.getId());
        if (!exists) {
            com.fadd.models.PersonaLogro pl = new com.fadd.models.PersonaLogro(persona, logro);
            personaLogroRepository.save(pl);
        }
        // Notificar logro (DB + email async)
        notificacionService.crearNotificaciones(
            java.util.Collections.singletonList(persona),
            "¡Logro otorgado!",
            logro.getNombre() + ": " + logro.getDescripcion(),
            "LOGRO",
            "/logros"
        );
        notificationService.notifyAchievement(persona.getEmail(), logro.getNombre());
    }
}
