package com.fadd.service;

import com.fadd.models.Asignatura;
import com.fadd.models.Grado;
import com.fadd.models.Persona;
import com.fadd.models.Usuarios;
import com.fadd.dto.AsignaturaDTO;
import com.fadd.dto.ProfesorDTO;
import com.fadd.repository.AsignaturaRepository;
import com.fadd.repository.GradoRepository;
import com.fadd.repository.PersonaRepository;
import com.fadd.security.InputSanitizer;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Servicio académico de asignaturas: CRUD, equipo docente, matrícula de
 * estudiantes (manual, por CSV y auto-inscripción) e importación masiva.
 */
@Service
public class AsignaturaService {

    private static final int MAX_CSV_LINES = 500;

    private final AsignaturaRepository asignaturaRepository;
    private final PersonaRepository personaRepository;
    private final GradoRepository gradoRepository;
    private final LogroService logroService;

    public AsignaturaService(AsignaturaRepository asignaturaRepository, PersonaRepository personaRepository,
                             GradoRepository gradoRepository, LogroService logroService) {
        this.asignaturaRepository = asignaturaRepository;
        this.personaRepository = personaRepository;
        this.gradoRepository = gradoRepository;
        this.logroService = logroService;
    }

    // ===== Consultas =====

    @Transactional(readOnly = true)
    public List<AsignaturaDTO> findAll() {
        return toSortedDTOs(asignaturaRepository.findAll());
    }

    @Transactional(readOnly = true)
    public AsignaturaDTO findById(Long id) {
        return toDTO(getAsignatura(id));
    }

    @Transactional(readOnly = true)
    public List<AsignaturaDTO> search(String query) {
        if (query == null || query.isBlank()) return findAll();
        String q = query.trim();
        return toSortedDTOs(asignaturaRepository
                .findByNombreContainingIgnoreCaseOrSiglasContainingIgnoreCase(q, q));
    }

    /**
     * Asignaturas del usuario: las que imparte (profesor) o en las que está
     * matriculado (estudiante). Un administrador ve todas.
     */
    @Transactional(readOnly = true)
    public List<AsignaturaDTO> findMine(String username) {
        Persona persona = getPersonaByUsername(username);
        if (persona.getRole() == Usuarios.Role.ROLE_ADMIN) return findAll();
        return toSortedDTOs(asignaturaRepository.findByMiembro(persona.getId()));
    }

    // ===== CRUD =====

    @Transactional
    public AsignaturaDTO create(AsignaturaDTO dto, String username) {
        Persona creador = getPersonaByUsername(username);
        Asignatura a = new Asignatura();
        applyEditableFields(a, dto);
        a.setCreador(creador);
        a.setGrado(getGrado(dto.getGradoId()));
        return toDTO(asignaturaRepository.save(a));
    }

    @Transactional
    public AsignaturaDTO update(Long id, AsignaturaDTO dto) {
        Asignatura a = getAsignatura(id);
        applyEditableFields(a, dto);
        if (dto.getGradoId() != null) a.setGrado(getGrado(dto.getGradoId()));
        return toDTO(asignaturaRepository.save(a));
    }

    @Transactional
    public void delete(Long id) {
        Asignatura a = getAsignatura(id);
        // Liberamos las relaciones N:M antes de borrar para evitar huérfanos en tablas puente
        a.getProfesores().clear();
        a.getEstudiantes().clear();
        asignaturaRepository.delete(a);
    }

    // ===== Equipo docente (admin) =====

    @Transactional
    public AsignaturaDTO addProfesor(Long asignaturaId, Long personaId) {
        Asignatura a = getAsignatura(asignaturaId);
        Persona p = getPersona(personaId);
        if (p.getRole() != Usuarios.Role.ROLE_PROFESOR) {
            throw new RuntimeException("El usuario no tiene rol de profesor");
        }
        if (!containsPersona(a.getProfesores(), p.getId())) a.getProfesores().add(p);
        return toDTO(asignaturaRepository.save(a));
    }

    @Transactional
    public AsignaturaDTO removeProfesor(Long asignaturaId, Long personaId) {
        Asignatura a = getAsignatura(asignaturaId);
        a.getProfesores().removeIf(p -> p.getId().equals(personaId));
        return toDTO(asignaturaRepository.save(a));
    }

    // ===== Matrícula (admin) =====

    @Transactional
    public AsignaturaDTO addEstudiante(Long asignaturaId, Long personaId) {
        Asignatura a = getAsignatura(asignaturaId);
        Persona p = getPersona(personaId);
        if (p.getRole() != Usuarios.Role.ROLE_ESTUDIANTE) {
            throw new RuntimeException("El usuario no tiene rol de estudiante");
        }
        if (!containsPersona(a.getEstudiantes(), p.getId())) a.getEstudiantes().add(p);
        return toDTO(asignaturaRepository.save(a));
    }

    @Transactional
    public AsignaturaDTO removeEstudiante(Long asignaturaId, Long personaId) {
        Asignatura a = getAsignatura(asignaturaId);
        a.getEstudiantes().removeIf(p -> p.getId().equals(personaId));
        return toDTO(asignaturaRepository.save(a));
    }

    /**
     * Matricula en bloque a partir de un CSV cuya primera columna es el email.
     * Ignora emails desconocidos, usuarios que no son estudiantes y duplicados.
     */
    @Transactional
    public AsignaturaDTO importEstudiantesCsv(Long asignaturaId, InputStream inputStream) {
        Asignatura a = getAsignatura(asignaturaId);
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(inputStream, StandardCharsets.UTF_8))) {
            String line;
            boolean header = true;
            int lineCount = 0;
            while ((line = reader.readLine()) != null) {
                if (header) { header = false; continue; }
                if (++lineCount > MAX_CSV_LINES) {
                    throw new RuntimeException("El CSV excede el límite máximo de " + MAX_CSV_LINES + " líneas");
                }
                String[] parts = splitCsvLine(line);
                if (parts.length < 1 || parts[0].trim().isEmpty()) continue;

                personaRepository.findByEmail(parts[0].trim()).ifPresent(p -> {
                    if (p.getRole() == Usuarios.Role.ROLE_ESTUDIANTE && !containsPersona(a.getEstudiantes(), p.getId())) {
                        a.getEstudiantes().add(p);
                    }
                });
            }
            return toDTO(asignaturaRepository.save(a));
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Error al procesar el CSV de estudiantes");
        }
    }

    // ===== Auto-inscripción (estudiantes) =====

    @Transactional
    public AsignaturaDTO inscribirse(Long asignaturaId, String username) {
        Asignatura a = getAsignatura(asignaturaId);
        Persona p = getPersonaByUsername(username);
        if (p.getRole() != Usuarios.Role.ROLE_ESTUDIANTE) {
            throw new RuntimeException("Solo los estudiantes pueden inscribirse en una asignatura");
        }
        if (containsPersona(a.getEstudiantes(), p.getId())) {
            return toDTO(a); // idempotente: ya estaba inscrito
        }
        a.getEstudiantes().add(p);
        Asignatura saved = asignaturaRepository.save(a);
        otorgarLogrosDeInscripcion(p.getId(), username);
        return toDTO(saved);
    }

    @Transactional
    public AsignaturaDTO desinscribirse(Long asignaturaId, String username) {
        Asignatura a = getAsignatura(asignaturaId);
        a.getEstudiantes().removeIf(p -> p.getUsername().equals(username));
        return toDTO(asignaturaRepository.save(a));
    }

    // ===== Importación masiva de asignaturas =====

    /**
     * Formato: nombre;siglas;descripcion;url;aula;grado
     * La columna grado es opcional y admite el id o el nombre del grado. Si se
     * omite se usa el primer grado disponible.
     */
    @Transactional
    public List<AsignaturaDTO> importFromCsv(InputStream inputStream, String adminUsername) {
        Persona admin = getPersonaByUsername(adminUsername);
        List<Grado> grados = gradoRepository.findAll();
        if (grados.isEmpty()) {
            throw new RuntimeException("Error al procesar el CSV: no hay grados disponibles para asignar las asignaturas");
        }
        Grado defaultGrado = grados.get(0);

        List<Asignatura> pendientes = new ArrayList<>();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(inputStream, StandardCharsets.UTF_8))) {
            String line;
            int lineNumber = 0;
            while ((line = reader.readLine()) != null) {
                lineNumber++;
                if (lineNumber == 1) continue; // cabecera
                if (lineNumber - 1 > MAX_CSV_LINES) {
                    throw new RuntimeException("El CSV excede el límite máximo de " + MAX_CSV_LINES + " líneas");
                }
                String[] parts = splitCsvLine(line);
                String nombre = column(parts, 0);
                if (nombre.isEmpty()) continue;
                String siglas = column(parts, 1);
                if (siglas.isEmpty()) {
                    throw new RuntimeException("Error al procesar el CSV: la línea " + lineNumber + " no tiene siglas");
                }

                Asignatura a = new Asignatura();
                a.setNombre(InputSanitizer.sanitize(nombre));
                a.setSiglas(normalizeSiglas(siglas));
                a.setDescripcion(InputSanitizer.sanitize(column(parts, 2)));
                a.setUrl(InputSanitizer.sanitizeUrl(column(parts, 3)));
                a.setAula(InputSanitizer.sanitize(column(parts, 4)));
                a.setCreador(admin);
                a.setGrado(resolveGrado(grados, column(parts, 5)).orElse(defaultGrado));
                pendientes.add(a);
            }
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Error al procesar el CSV");
        }
        return asignaturaRepository.saveAll(pendientes).stream().map(this::toDTO).collect(Collectors.toList());
    }

    // ===== Helpers =====

    private Asignatura getAsignatura(Long id) {
        return asignaturaRepository.findById(id != null ? id : 0L)
                .orElseThrow(() -> new RuntimeException("Asignatura no encontrada con id: " + id));
    }

    private Persona getPersona(Long id) {
        return personaRepository.findById(id != null ? id : 0L)
                .orElseThrow(() -> new RuntimeException("Persona no encontrada"));
    }

    private Persona getPersonaByUsername(String username) {
        return personaRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado: " + username));
    }

    private Grado getGrado(Long id) {
        return gradoRepository.findById(id != null ? id : 0L)
                .orElseThrow(() -> new RuntimeException("Grado no encontrado con id: " + id));
    }

    private void applyEditableFields(Asignatura a, AsignaturaDTO dto) {
        a.setNombre(InputSanitizer.sanitize(trim(dto.getNombre())));
        a.setSiglas(normalizeSiglas(dto.getSiglas()));
        a.setDescripcion(InputSanitizer.sanitize(trim(dto.getDescripcion())));
        a.setAula(InputSanitizer.sanitize(trim(dto.getAula())));
        a.setUrl(InputSanitizer.sanitizeUrl(trim(dto.getUrl())));
    }

    private void otorgarLogrosDeInscripcion(Long personaId, String username) {
        try {
            int cursos = asignaturaRepository.findByMiembro(personaId).size();
            if (cursos >= 1) logroService.otorgarLogro(personaId, "PRIMER_CURSO");
            if (cursos >= 3) logroService.otorgarLogro(personaId, "TRES_CURSOS");
            if (cursos >= 5) logroService.otorgarLogro(personaId, "PLENO_CURSOS");
        } catch (Exception ex) {
            // Los logros nunca deben bloquear la inscripción
        }
    }

    static Optional<Grado> resolveGrado(List<Grado> grados, String value) {
        if (value == null || value.isBlank()) return Optional.empty();
        String v = value.trim();
        return grados.stream()
                .filter(g -> String.valueOf(g.getId()).equals(v) || (g.getNombre() != null && g.getNombre().equalsIgnoreCase(v)))
                .findFirst();
    }

    static String normalizeSiglas(String siglas) {
        String s = InputSanitizer.sanitize(trim(siglas));
        return s == null ? null : s.toUpperCase(Locale.ROOT);
    }

    static String[] splitCsvLine(String line) {
        String[] parts = line.split(";", -1);
        if (parts.length == 1 && line.contains(",")) parts = line.split(",", -1);
        return parts;
    }

    private static String column(String[] parts, int index) {
        return parts.length > index && parts[index] != null ? parts[index].trim() : "";
    }

    private static String trim(String value) {
        return value == null ? null : value.trim();
    }

    private static boolean containsPersona(List<Persona> personas, Long id) {
        return personas != null && personas.stream().anyMatch(p -> p.getId() != null && p.getId().equals(id));
    }

    private List<AsignaturaDTO> toSortedDTOs(List<Asignatura> asignaturas) {
        return asignaturas.stream()
                .sorted(Comparator.comparing(Asignatura::getNombre, String.CASE_INSENSITIVE_ORDER))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    private AsignaturaDTO toDTO(Asignatura a) {
        Set<Long> profesorIds = a.getProfesores() != null
                ? a.getProfesores().stream().map(Persona::getId).collect(Collectors.toSet())
                : new HashSet<>();
        Set<Long> estudianteIds = a.getEstudiantes() != null
                ? a.getEstudiantes().stream().map(Persona::getId).collect(Collectors.toSet())
                : new HashSet<>();
        AsignaturaDTO dto = new AsignaturaDTO();
        dto.setId(a.getId());
        dto.setNombre(a.getNombre());
        dto.setSiglas(a.getSiglas());
        dto.setDescripcion(a.getDescripcion());
        dto.setAula(a.getAula());
        dto.setUrl(a.getUrl());
        dto.setCreadorId(a.getCreador() != null ? a.getCreador().getId() : null);
        dto.setCreadorNombre(a.getCreador() != null ? a.getCreador().getNombreCompleto() : null);
        dto.setProfesorIds(profesorIds);
        if (a.getProfesores() != null) {
            dto.setProfesoresDetalle(a.getProfesores().stream()
                    .map(p -> new ProfesorDTO(p.getId(), p.getNombre(), p.getApellido(), p.getEmail()))
                    .collect(Collectors.toList()));
        }
        dto.setEstudianteIds(estudianteIds);
        dto.setGradoId(a.getGrado() != null ? a.getGrado().getId() : null);
        dto.setGradoNombre(a.getGrado() != null ? a.getGrado().getNombre() : null);
        return dto;
    }
}
