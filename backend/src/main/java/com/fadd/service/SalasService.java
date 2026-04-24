package com.fadd.service;

import com.fadd.dto.*;
import com.fadd.models.*;
import com.fadd.repository.*;
import com.fadd.security.InputSanitizer;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class SalasService {

    private final SalasRepository salasRepository;
    private final AsignacionSalasRepository asignacionRepository;
    private final AsignaturaRepository asignaturaRepository;
    private final PersonaRepository personaRepository;

    public SalasService(SalasRepository salasRepository,
                        AsignacionSalasRepository asignacionRepository,
                        AsignaturaRepository asignaturaRepository,
                        PersonaRepository personaRepository) {
        this.salasRepository = salasRepository;
        this.asignacionRepository = asignacionRepository;
        this.asignaturaRepository = asignaturaRepository;
        this.personaRepository = personaRepository;
    }

    @Transactional
    public List<SalaDTO> crearSalasPorPorcentaje(SalaCreateRequestDTO request) {
        Asignatura asignatura = asignaturaRepository.findById(request.getAsignaturaId())
                .orElseThrow(() -> new RuntimeException("Asignatura no encontrada"));

        Persona profesor = personaRepository.findById(request.getProfesorId())
                .orElseThrow(() -> new RuntimeException("Profesor no encontrado"));

        int alumnosEstimados = Optional.ofNullable(request.getAlumnosEstimados())
                .orElse(asignatura.getEstudiantes().size());

        int salasEstudio = (int) Math.ceil(alumnosEstimados * (request.getPorcentajeSalas() / 100d));
        salasEstudio = Math.max(0, salasEstudio);

        List<Salas> creadas = new ArrayList<>();

        Salas salaProfesor = construirSalaBase(request, asignatura, profesor,
            String.format("Clase %s", request.getTituloBase()));
        salaProfesor.setEstado(Salas.EstadoSala.ABIERTA);
        salaProfesor.setEsSalaProfesor(true);
        Salas guardadaProfesor = salasRepository.save(salaProfesor);
        asignarParticipantes(guardadaProfesor, profesor, asignatura.getEstudiantes());
        creadas.add(guardadaProfesor);

        for (int i = 0; i < salasEstudio - 1; i++) {
                    Salas salaEstudio = construirSalaBase(request, asignatura, profesor,
                        String.format("Estudio %d", i + 1));
            salaEstudio.setEstado(Salas.EstadoSala.CREADA);
            salaEstudio.setEsSalaProfesor(false);
            Salas guardadaEstudio = salasRepository.save(salaEstudio);
            asignarParticipantes(guardadaEstudio, profesor, asignatura.getEstudiantes());
            creadas.add(guardadaEstudio);
        }

        return creadas.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<SalaDTO> listarSalasPorAsignatura(Long asignaturaId) {
        List<Salas> salas = salasRepository.findByAsignaturaId(asignaturaId);
        Map<Long, List<AsignacionSalas>> asignacionesPorSala = asignacionRepository
                .findBySalaIdIn(salas.stream().map(Salas::getId).toList())
                .stream()
                .collect(Collectors.groupingBy(a -> a.getSala().getId()));
        return salas.stream()
                .map(sala -> toDTO(sala, asignacionesPorSala.getOrDefault(sala.getId(), List.of())))
                .collect(Collectors.toList());
    }

    public Optional<SalaDTO> buscarSalaPorId(String salaId) {
        return salasRepository.findBySalaId(salaId).map(this::toDTO);
    }

    private Salas construirSalaBase(SalaCreateRequestDTO request, Asignatura asignatura,
                                    Persona profesor, String titulo) {
        Salas sala = new Salas();
        sala.setTitulo(InputSanitizer.sanitize(titulo));
        sala.setCapacidad(Optional.ofNullable(request.getCapacidadPorSala()).orElse(10));
        sala.setPorcentajeActivo(request.getPorcentajeSalas());
        sala.setHoraInicio(request.getHoraInicio());
        sala.setHoraFin(request.getHoraFin());
        sala.setAulaVirtual(InputSanitizer.sanitize("Virtual " + UUID.randomUUID()));
        String nombreAsignatura = normalizarSlug(Optional.ofNullable(asignatura.getNombre()).orElse("asignatura"));
        String fechaHoy = LocalDate.now(ZoneId.of("Europe/Madrid"))
            .format(DateTimeFormatter.ofPattern("dd-MM-yyyy"));
        String sufijo = UUID.randomUUID().toString().replace("-", "").substring(0, 8);
        sala.setJitsiRoom(String.format("%s-%s-%s", nombreAsignatura, fechaHoy, sufijo));
        sala.setAsignatura(asignatura);
        sala.setProfesor(profesor);
        return sala;
    }

        private String normalizarSlug(String valor) {
        String normalizado = Normalizer.normalize(valor, Normalizer.Form.NFD)
            .replaceAll("\\p{M}", "");
        normalizado = normalizado.replaceAll("[^a-zA-Z0-9]+", "-");
        normalizado = normalizado.replaceAll("(^-|-$)", "");
        return normalizado.toLowerCase(Locale.ROOT);
        }

    private SalaDTO toDTO(Salas sala) {
        List<AsignacionSalas> asignaciones = asignacionRepository.findBySalaId(sala.getId());
        return toDTO(sala, asignaciones);
    }

    private void asignarParticipantes(Salas sala, Persona profesor, List<Persona> estudiantes) {
        if (profesor != null) {
            crearAsignacion(sala, profesor, profesor.getRole(), true, AsignacionSalas.EstadoAsignacion.PENDIENTE);
        }
        if (estudiantes != null) {
            for (Persona estudiante : estudiantes) {
                crearAsignacion(sala, estudiante, estudiante.getRole(), false, AsignacionSalas.EstadoAsignacion.PENDIENTE);
            }
        }
    }

    private void crearAsignacion(Salas sala, Persona persona, Usuarios.Role rol, boolean moderador,
            AsignacionSalas.EstadoAsignacion estado) {
        if (persona == null) {
            return;
        }
        AsignacionSalas asignacion = new AsignacionSalas();
        asignacion.setSala(sala);
        asignacion.setPersona(persona);
        asignacion.setRol(rol);
        asignacion.setModerador(moderador);
        asignacion.setEstado(estado);
        asignacionRepository.save(asignacion);
    }

    private SalaDTO toDTO(Salas sala, List<AsignacionSalas> asignaciones) {
        SalaDTO dto = new SalaDTO();
        dto.setId(sala.getId());
        dto.setSalaId(sala.getSalaId());
        dto.setTitulo(sala.getTitulo());
        dto.setEstado(sala.getEstado());
        dto.setCapacidad(sala.getCapacidad());
        dto.setPorcentajeActivo(sala.getPorcentajeActivo());
        dto.setEsSalaProfesor(sala.getEsSalaProfesor());
        dto.setJitsiRoom(sala.getJitsiRoom());
        dto.setHoraInicio(sala.getHoraInicio());
        dto.setHoraFin(sala.getHoraFin());
        if (sala.getProfesor() != null) {
            dto.setProfesor(personaToDto(sala.getProfesor()));
        }
        dto.setAsignaciones(asignaciones.stream()
                .map(this::toAsignacionDTO)
                .collect(Collectors.toList()));
        asignaciones.stream().filter(AsignacionSalas::isModerador).findFirst()
                .map(AsignacionSalas::getPersona)
                .ifPresent(persona -> dto.setModerador(personaToDto(persona)));
        return dto;
    }

    private SalaAsignacionDTO toAsignacionDTO(AsignacionSalas asignacion) {
        SalaAsignacionDTO dto = new SalaAsignacionDTO();
        dto.setPersonaId(asignacion.getPersona().getId());
        dto.setPersonaNombre(asignacion.getPersona().getNombreCompleto());
        dto.setRol(asignacion.getRol());
        dto.setEstado(asignacion.getEstado());
        dto.setModerador(asignacion.isModerador());
        dto.setAsignadoEn(asignacion.getAsignadoEn());
        return dto;
    }

    private UsuarioDTO personaToDto(Persona persona) {
        UsuarioDTO dto = new UsuarioDTO();
        dto.setId(persona.getId());
        dto.setUsername(persona.getUsername());
        dto.setNombre(persona.getNombre());
        dto.setApellido(persona.getApellido());
        dto.setEmail(persona.getEmail());
        dto.setTelefono(persona.getTelefono());
        dto.setRole(persona.getRole().name());
        dto.setPuntuacion(persona.getPuntuacion());
        dto.setAvatar(persona.getAvatar());
        if (persona.getGrado() != null) {
            dto.setGradoId(persona.getGrado().getId());
            dto.setGradoNombre(persona.getGrado().getNombre());
        }
        return dto;
    }
}
