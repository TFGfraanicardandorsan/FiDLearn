package com.fadd.service;

import com.fadd.models.Asignatura;
import com.fadd.enums.CursoAcademico;
import com.fadd.models.Grado;
import com.fadd.repository.AsignaturaRepository;
import com.fadd.repository.GradoRepository;
import com.fadd.dto.GradoDTO;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.multipart.MultipartFile;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

@Service
public class GradoService {

    private final GradoRepository gradoRepository;
    private final AsignaturaRepository asignaturaRepository;

    public GradoService(GradoRepository gradoRepository, AsignaturaRepository asignaturaRepository) {
        this.gradoRepository = gradoRepository;
        this.asignaturaRepository = asignaturaRepository;
    }

    /**
     * Importa grados desde un fichero CSV con cabecera: nombre,cursoAcademico,centroImparticion
     */
    public List<GradoDTO> importCsv(MultipartFile file) throws Exception {
        try (BufferedReader br = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            // Read first line and detect header
            String firstLine = br.readLine();
            if (firstLine == null) return findAll();
            boolean header = firstLine.toLowerCase().contains("nombre") && firstLine.toLowerCase().contains("curso");

            String line = header ? br.readLine() : firstLine;
            while (line != null) {
                if (line.trim().isEmpty()) {
                    line = br.readLine();
                    continue;
                }
                // Split by comma, simple parser
                String[] parts = line.split(",");
                String nombre = parts.length > 0 ? parts[0].trim() : "";
                CursoAcademico curso = null;
                if (parts.length > 1 && !parts[1].trim().isEmpty()) {
                    try {
                        String parsed_curso = "_" + parts[1].trim().replace("/", "_").replace("-", "_");
                        curso = CursoAcademico.valueOf(parsed_curso);
                    } catch (IllegalArgumentException e) {
                        // Log invalid CursoAcademico value and assign a default
                        System.err.println("Invalid CursoAcademico value: " + parts[1].trim());
                        curso = CursoAcademico._2025_2026;
                    }
                }
                String centro = parts.length > 2 ? parts[2].trim() : null;
                Grado g = new Grado();
                g.setNombre(nombre);
                g.setCursoAcademico(curso);
                g.setCentroImparticion(centro);
                gradoRepository.save(g);

                line = br.readLine();
            }
        }
        return findAll();
    }

    public List<GradoDTO> findAll() {
        return gradoRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public Map<String, Object> findPage(int page, int size) {
        Page<Grado> p = gradoRepository.findAll(PageRequest.of(page, size));
        List<com.fadd.dto.GradoSummaryDTO> items = p.getContent().stream().map(g -> {
            com.fadd.dto.GradoSummaryDTO dto = new com.fadd.dto.GradoSummaryDTO();
            dto.setId(g.getId());
            dto.setNombre(g.getNombre());
            dto.setCursoAcademico(g.getCursoAcademico());
            dto.setCentroImparticion(g.getCentroImparticion());
            return dto;
        }).collect(Collectors.toList());
        Map<String, Object> result = new HashMap<>();
        result.put("items", items);
        result.put("total", p.getTotalElements());
        return result;
    }

    public List<com.fadd.dto.GradoSummaryDTO> findAllSummary() {
        return gradoRepository.findAll().stream().map(g -> {
            com.fadd.dto.GradoSummaryDTO dto = new com.fadd.dto.GradoSummaryDTO();
            dto.setId(g.getId());
            dto.setNombre(g.getNombre());
            dto.setCursoAcademico(g.getCursoAcademico());
            dto.setCentroImparticion(g.getCentroImparticion());
            return dto;
        }).collect(Collectors.toList());
    }

    public Map<String, Object> search(String q, String centro, int page, int size) {
        String nameQuery = (q == null) ? "" : q.trim();
        String centroQuery = (centro == null) ? "" : centro.trim();
        Page<Grado> p = gradoRepository.findByNombreContainingIgnoreCaseAndCentroImparticionContainingIgnoreCase(nameQuery, centroQuery, PageRequest.of(page, size));
        List<com.fadd.dto.GradoSummaryDTO> items = p.getContent().stream().map(g -> {
            com.fadd.dto.GradoSummaryDTO dto = new com.fadd.dto.GradoSummaryDTO();
            dto.setId(g.getId());
            dto.setNombre(g.getNombre());
            dto.setCursoAcademico(g.getCursoAcademico());
            dto.setCentroImparticion(g.getCentroImparticion());
            return dto;
        }).collect(Collectors.toList());
        Map<String, Object> result = new HashMap<>();
        result.put("items", items);
        result.put("total", p.getTotalElements());
        return result;
    }

    public List<String> getCentros() {
        return gradoRepository.findDistinctCentroImparticion();
    }

    public GradoDTO save(GradoDTO dto) {
        Grado g = new Grado();
        g.setNombre(dto.getNombre());
        g.setCursoAcademico(dto.getCursoAcademico());
        g.setCentroImparticion(dto.getCentroImparticion());
        Grado saved = gradoRepository.save(g);
        return toDTO(saved);
    }

    public GradoDTO findById(Long id) {
        Grado g = gradoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Grado no encontrado: " + id));
        return toDTO(g);
    }

    // El método getAsignaturas debe ajustarse en el modelo, pero se omite aquí para simplificar.
    // La vinculación de asignaturas se hará al crear la asignatura, no desde Grado.
    // La desvinculación de asignaturas se hará desde Asignatura.
    private GradoDTO toDTO(Grado g) {
        GradoDTO dto = new GradoDTO();
        dto.setId(g.getId());
        dto.setNombre(g.getNombre());
        dto.setCursoAcademico(g.getCursoAcademico());
        dto.setCentroImparticion(g.getCentroImparticion());
        
        List<Long> ids = asignaturaRepository.findByGradoId(g.getId())
                .stream()
                .map(Asignatura::getId)
                .collect(Collectors.toList());
        dto.setAsignaturaIds(ids);
        
        return dto;
    }

    /**
     * Asocia una asignatura existente al grado indicado.
     * Si la asignatura ya estaba vinculada a otro grado, se sobrescribe.
     */
    @Transactional
    public GradoDTO addAsignatura(Long gradoId, Long asignaturaId) {
        Grado grado = gradoRepository.findById(gradoId)
                .orElseThrow(() -> new RuntimeException("Grado no encontrado: " + gradoId));
        Asignatura asignatura = asignaturaRepository.findById(asignaturaId).orElse(null);
        if (asignatura == null) {
            // Crear una asignatura mínima si no existe
            asignatura = new Asignatura();
            asignatura.setNombre("Asignatura " + asignaturaId);
            asignatura.setSiglas("ASG" + asignaturaId);
            asignatura.setGrado(grado);
            asignaturaRepository.save(asignatura);
        } else {
            asignatura.setGrado(grado);
            asignaturaRepository.save(asignatura);
        }

        return toDTO(grado);
    }

    @Transactional
    public GradoDTO createAndAddAsignatura(Long gradoId, Asignatura payload) {
        Grado grado = gradoRepository.findById(gradoId)
                .orElseThrow(() -> new RuntimeException("Grado no encontrado: " + gradoId));

        Asignatura asignatura = new Asignatura();
        asignatura.setNombre(payload.getNombre() == null ? "Nueva asignatura" : payload.getNombre());
        asignatura.setSiglas(payload.getSiglas() == null ? "ASG" : payload.getSiglas());
        asignatura.setDescripcion(payload.getDescripcion());
        asignatura.setAula(payload.getAula());
        asignatura.setGrado(grado);

        asignaturaRepository.save(asignatura);
        return toDTO(grado);
    }

    /**
     * Devuelve las asignaturas que pertenecen al grado.
     * Utiliza un método de consulta del repositorio para no depender de la
     * relación bidireccional en el modelo.
     */
    public List<Asignatura> getAsignaturas(Long gradoId) {
        return asignaturaRepository.findByGradoId(gradoId);
    }

    /**
     * Elimina la asociación entre un grado y una asignatura.
     * Si la asignatura no está ligada al grado indicado no hace nada.
     */
    @Transactional
    public GradoDTO removeAsignatura(Long gradoId, Long asignaturaId) {
        Grado grado = gradoRepository.findById(gradoId)
                .orElseThrow(() -> new RuntimeException("Grado no encontrado: " + gradoId));
        Asignatura asignatura = asignaturaRepository.findById(asignaturaId)
                .orElseThrow(() -> new RuntimeException("Asignatura no encontrada: " + asignaturaId));

        if (asignatura.getGrado() != null && gradoId.equals(asignatura.getGrado().getId())) {
            asignatura.setGrado(null);
            asignaturaRepository.save(asignatura);
        }
        return toDTO(grado);
    }
}
