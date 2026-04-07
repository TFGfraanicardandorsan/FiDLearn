package com.fadd.service;

import com.fadd.models.ChatGrupo;
import com.fadd.models.Mensaje;
import com.fadd.models.Persona;
import com.fadd.dto.MensajeDTO;
import com.fadd.repository.ChatGrupoRepository;
import com.fadd.repository.MensajeRepository;
import com.fadd.repository.PersonaRepository;
import com.fadd.repository.AsignaturaRepository;
import com.fadd.security.InputSanitizer;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import java.util.Collections;

@Service
public class MensajeService {

    private final MensajeRepository mensajeRepository;
    private final PersonaRepository personaRepository;
    private final AsignaturaRepository asignaturaRepository;
    private final NotificacionService notificacionService;

    private final ChatGrupoRepository chatGrupoRepository;

    @Autowired
    private NotificationService notificationService;

    public MensajeService(MensajeRepository mensajeRepository,
                          PersonaRepository personaRepository,
                          AsignaturaRepository asignaturaRepository,
                          NotificacionService notificacionService,
                          ChatGrupoRepository chatGrupoRepository) {
        this.mensajeRepository = mensajeRepository;
        this.personaRepository = personaRepository;
        this.asignaturaRepository = asignaturaRepository;
        this.notificacionService = notificacionService;
        this.chatGrupoRepository = chatGrupoRepository;
    }

    public List<MensajeDTO> getMensajesUsuario(Long userId) {
        return mensajeRepository.findByUsuario(userId).stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    public List<MensajeDTO> getConversacion(Long userId1, Long userId2) {
        return mensajeRepository.findConversacion(userId1, userId2).stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    public List<MensajeDTO> getMensajesGrupo(Long grupoId) {
        return mensajeRepository.findByChatGrupoId(grupoId).stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    public long countNoLeidos(Long userId) {
        return mensajeRepository.countNoLeidos(userId);
    }

    public MensajeDTO enviarMensaje(MensajeDTO dto, String username) {
        Persona remitente = personaRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("Remitente no encontrado"));

        Mensaje mensaje = new Mensaje();
        mensaje.setContenido(InputSanitizer.sanitize(dto.getContenido()));
        mensaje.setFechaEnvio(LocalDateTime.now());
        mensaje.setLeido(false);
        mensaje.setRemitente(remitente);

        if (dto.getChatGrupoId() != null) {
            // Group Message
            ChatGrupo grupo = chatGrupoRepository.findById(dto.getChatGrupoId())
                    .orElseThrow(() -> new RuntimeException("Grupo no encontrado"));
            mensaje.setChatGrupo(grupo);
            
            // To simplify, we do not set a destinatario
        } else {
            // 1-to-1 message
            Persona destinatario = personaRepository.findById(dto.getDestinatarioId() != null ? dto.getDestinatarioId() : 0L)
                .orElseThrow(() -> new RuntimeException("Destinatario no encontrado"));
            mensaje.setDestinatario(destinatario);
        }

        if (dto.getAsignaturaId() != null) {
            mensaje.setAsignatura(asignaturaRepository.findById(dto.getAsignaturaId() != null ? dto.getAsignaturaId() : 0L).orElse(null));
        }

        MensajeDTO result = toDTO(mensajeRepository.save(mensaje));

        // Create notification for recipient (only for 1-to-1 for now to avoid spamming groups)
        if (mensaje.getDestinatario() != null) {
            notificacionService.crearNotificaciones(
                Collections.singletonList(mensaje.getDestinatario()),
                "Nuevo mensaje de " + remitente.getNombreCompleto(),
                dto.getContenido().length() > 100 ? dto.getContenido().substring(0, 100) + "..." : dto.getContenido(),
                "MENSAJE",
                "/mensajes"
            );
            // Notify recipient via email
            notificationService.notifyMessage(mensaje.getDestinatario().getEmail(), remitente.getNombreCompleto(), dto.getContenido());
        }

        return result;
    }

    public void marcarLeidos(Long userId1, Long userId2) {
        List<Mensaje> mensajes = mensajeRepository.findConversacion(userId1, userId2);
        for (Mensaje m : mensajes) {
            if (m.getDestinatario().getId().equals(userId1) && !m.getLeido()) {
                m.setLeido(true);
                mensajeRepository.save(m);
            }
        }
    }

    private MensajeDTO toDTO(Mensaje m) {
        MensajeDTO dto = new MensajeDTO();
        dto.setId(m.getId());
        dto.setContenido(m.getContenido());
        dto.setFechaEnvio(m.getFechaEnvio().toString());
        dto.setLeido(m.getLeido());
        dto.setRemitenteId(m.getRemitente().getId());
        dto.setRemitenteNombre(m.getRemitente().getNombreCompleto());
        if (m.getDestinatario() != null) {
            dto.setDestinatarioId(m.getDestinatario().getId());
            dto.setDestinatarioNombre(m.getDestinatario().getNombreCompleto());
        }
        if (m.getAsignatura() != null) {
            dto.setAsignaturaId(m.getAsignatura().getId());
            dto.setAsignaturaNombre(m.getAsignatura().getNombre());
        }
        if (m.getChatGrupo() != null) {
            dto.setChatGrupoId(m.getChatGrupo().getId());
            dto.setChatGrupoNombre(m.getChatGrupo().getNombre());
        }
        return dto;
    }
}
