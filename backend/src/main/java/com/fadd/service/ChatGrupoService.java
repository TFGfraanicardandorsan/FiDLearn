package com.fadd.service;

import com.fadd.dto.ChatGrupoDTO;
import com.fadd.dto.CreateChatGrupoDTO;
import com.fadd.models.Asignatura;
import com.fadd.models.ChatGrupo;
import com.fadd.models.Persona;
import com.fadd.repository.AsignaturaRepository;
import com.fadd.repository.ChatGrupoRepository;
import com.fadd.repository.PersonaRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ChatGrupoService {

    private final ChatGrupoRepository chatGrupoRepository;
    private final PersonaRepository personaRepository;
    private final AsignaturaRepository asignaturaRepository;

    public ChatGrupoService(ChatGrupoRepository chatGrupoRepository,
                            PersonaRepository personaRepository,
                            AsignaturaRepository asignaturaRepository) {
        this.chatGrupoRepository = chatGrupoRepository;
        this.personaRepository = personaRepository;
        this.asignaturaRepository = asignaturaRepository;
    }

    public List<ChatGrupoDTO> getGruposDeUsuario(Long userId) {
        return chatGrupoRepository.findGruposByUsuarioId(userId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public ChatGrupoDTO crearGrupo(CreateChatGrupoDTO dto, String username) {
        Persona creador = personaRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Creador no encontrado"));

        Asignatura asignatura = asignaturaRepository.findById(dto.getAsignaturaId())
                .orElseThrow(() -> new RuntimeException("Asignatura no encontrada"));

        Set<Persona> miembros = new HashSet<>();
        miembros.add(creador); // add creator

        if (dto.getMiembroIds() != null) {
            for (Long id : dto.getMiembroIds()) {
                personaRepository.findById(id).ifPresent(miembros::add);
            }
        }

        // Check if all members are indeed belonging in the subject (either student or professor)
        // Here we can enforce the check (optional, but requested: "estudiantes que sean de su misma asignatura")
        for (Persona m : miembros) {
            boolean isStudent = asignatura.getEstudiantes().contains(m);
            boolean isProfessor = asignatura.getProfesores().contains(m);
            if (!isStudent && !isProfessor) {
                // If it's the creator but they are an admin, maybe skip the check
                if (!m.getRole().name().equals("ROLE_ADMIN")) {
                    throw new RuntimeException("El usuario " + m.getNombreCompleto() + " no pertenece a la asignatura");
                }
            }
        }

        ChatGrupo grupo = new ChatGrupo();
        grupo.setNombre(dto.getNombre());
        grupo.setAsignatura(asignatura);
        grupo.setCreador(creador);
        grupo.setFechaCreacion(LocalDateTime.now());
        grupo.setMiembros(miembros);

        return toDTO(chatGrupoRepository.save(grupo));
    }

    private ChatGrupoDTO toDTO(ChatGrupo grupo) {
        ChatGrupoDTO dto = new ChatGrupoDTO();
        dto.setId(grupo.getId());
        dto.setNombre(grupo.getNombre());
        dto.setAsignaturaId(grupo.getAsignatura().getId());
        dto.setAsignaturaNombre(grupo.getAsignatura().getNombre());
        dto.setCreadorId(grupo.getCreador().getId());
        dto.setCreadorNombre(grupo.getCreador().getNombreCompleto());
        dto.setFechaCreacion(grupo.getFechaCreacion().toString());

        List<ChatGrupoDTO.UsuarioGrupoDTO> miembros = grupo.getMiembros().stream()
                .map(m -> new ChatGrupoDTO.UsuarioGrupoDTO(m.getId(), m.getNombreCompleto(), m.getAvatarImagePath()))
                .collect(Collectors.toList());
        dto.setMiembros(miembros);

        return dto;
    }
}
