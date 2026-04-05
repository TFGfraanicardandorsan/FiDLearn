package com.fadd.service;

import com.fadd.models.Notificacion;
import com.fadd.models.Persona;
import com.fadd.dto.NotificacionDTO;
import com.fadd.repository.NotificacionRepository;
import org.springframework.stereotype.Service;
import com.fadd.enums.TipoNotificacion;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificacionService {

    private final NotificacionRepository notificacionRepository;

    public NotificacionService(NotificacionRepository notificacionRepository) {
        this.notificacionRepository = notificacionRepository;
    }

    public List<NotificacionDTO> getNotificaciones(Long userId) {
        return notificacionRepository.findByUsuarioIdOrderByFechaCreacionDesc(userId).stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    public List<NotificacionDTO> getNoLeidas(Long userId) {
        return notificacionRepository.findByUsuarioIdAndLeidaFalseOrderByFechaCreacionDesc(userId).stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    public long countNoLeidas(Long userId) {
        return notificacionRepository.countByUsuarioIdAndLeidaFalse(userId);
    }

    public void marcarLeida(Long notificacionId, Long userId) {
        Notificacion n = notificacionRepository.findById(notificacionId)
            .orElseThrow(() -> new RuntimeException("Notificación no encontrada"));
        if (!n.getUsuario().getId().equals(userId)) {
            throw new RuntimeException("Acceso denegado: la notificación no pertenece al usuario");
        }
        n.setLeida(true);
        notificacionRepository.save(n);
    }

    public void marcarTodasLeidas(Long userId) {
        List<Notificacion> noLeidas = notificacionRepository.findByUsuarioIdAndLeidaFalseOrderByFechaCreacionDesc(userId);
        for (Notificacion n : noLeidas) {
            n.setLeida(true);
        }
        notificacionRepository.saveAll(noLeidas);
    }

    public void crearNotificacion(Persona usuario, String titulo, String mensaje, String tipo, String enlace) {
        Notificacion n = new Notificacion();
        n.setTitulo(titulo);
        n.setMensaje(mensaje);
        // Safe parse of enum, default to INFO if invalid
        try {
            n.setTipo(TipoNotificacion.valueOf(tipo));
        } catch (Exception e) {
            n.setTipo(TipoNotificacion.INFO);
        }
        n.setFechaCreacion(LocalDateTime.now());
        n.setLeida(false);
        n.setEnlace(enlace);
        n.setUsuario(usuario);
        notificacionRepository.save(n);
    }

    /**
     * Crea notificaciones en batch para una lista de usuarios.
     */
    public void crearNotificaciones(List<Persona> usuarios, String titulo, String mensaje, String tipo, String enlace) {
        if (usuarios == null || usuarios.isEmpty()) return;
        final TipoNotificacion tipoEnum;
        tipoEnum = TipoNotificacion.valueOf(tipo);
        List<Notificacion> list = usuarios.stream().map(u -> {
        Notificacion n = new Notificacion();
        n.setTitulo(titulo);
        n.setMensaje(mensaje);
        n.setTipo(tipoEnum);
        n.setFechaCreacion(LocalDateTime.now());
        n.setLeida(false);
        n.setEnlace(enlace);
        n.setUsuario(u);
        return n;
        }).collect(Collectors.toList());
        notificacionRepository.saveAll(list);
    }

    private NotificacionDTO toDTO(Notificacion n) {
        NotificacionDTO dto = new NotificacionDTO();
        dto.setId(n.getId());
        dto.setTitulo(n.getTitulo());
        dto.setMensaje(n.getMensaje());
        dto.setTipo(n.getTipo().name());
        dto.setFechaCreacion(n.getFechaCreacion().toString());
        dto.setLeida(n.getLeida());
        dto.setEnlace(n.getEnlace());
        dto.setUsuarioId(n.getUsuario().getId());
        return dto;
    }
}
