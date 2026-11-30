package com.fadd.service;

import com.fadd.dto.AsignaturaDTO;
import com.fadd.models.Asignatura;
import com.fadd.models.Grado;
import com.fadd.models.Persona;
import com.fadd.models.Usuarios;
import com.fadd.repository.AsignaturaRepository;
import com.fadd.repository.GradoRepository;
import com.fadd.repository.PersonaRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

class AsignaturaServiceTest {

    @Mock private AsignaturaRepository asignaturaRepository;
    @Mock private PersonaRepository personaRepository;
    @Mock private GradoRepository gradoRepository;
    @Mock private LogroService logroService;

    @InjectMocks private AsignaturaService service;

    private Asignatura asignatura;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        asignatura = new Asignatura();
        asignatura.setId(1L);
        asignatura.setNombre("Algoritmia");
        asignatura.setSiglas("ALG");
        when(asignaturaRepository.findById(1L)).thenReturn(Optional.of(asignatura));
        when(asignaturaRepository.save(any(Asignatura.class))).thenAnswer(inv -> inv.getArgument(0));
        when(asignaturaRepository.saveAll(anyList())).thenAnswer(inv -> inv.getArgument(0));
    }

    private static Persona persona(long id, String username, Usuarios.Role role) {
        Persona p = new Persona();
        p.setId(id);
        p.setUsername(username);
        p.setRole(role);
        p.setNombre("N" + id);
        p.setApellido("A" + id);
        return p;
    }

    private static Grado grado(long id, String nombre) {
        Grado g = new Grado();
        g.setId(id);
        g.setNombre(nombre);
        return g;
    }

    @Test
    void inscribirseEsIdempotenteYNoDuplicaEstudiantes() {
        Persona alumno = persona(10L, "alumno", Usuarios.Role.ROLE_ESTUDIANTE);
        when(personaRepository.findByUsername("alumno")).thenReturn(Optional.of(alumno));

        service.inscribirse(1L, "alumno");
        AsignaturaDTO dto = service.inscribirse(1L, "alumno");

        assertEquals(1, asignatura.getEstudiantes().size());
        assertTrue(dto.getEstudianteIds().contains(10L));
    }

    @Test
    void soloLosEstudiantesPuedenInscribirse() {
        Persona profe = persona(20L, "profe", Usuarios.Role.ROLE_PROFESOR);
        when(personaRepository.findByUsername("profe")).thenReturn(Optional.of(profe));

        RuntimeException ex = assertThrows(RuntimeException.class, () -> service.inscribirse(1L, "profe"));
        assertTrue(ex.getMessage().startsWith("Solo los estudiantes pueden"));
        assertTrue(asignatura.getEstudiantes().isEmpty());
    }

    @Test
    void addProfesorNoDuplica() {
        Persona profe = persona(20L, "profe", Usuarios.Role.ROLE_PROFESOR);
        when(personaRepository.findById(20L)).thenReturn(Optional.of(profe));

        service.addProfesor(1L, 20L);
        service.addProfesor(1L, 20L);

        assertEquals(1, asignatura.getProfesores().size());
    }

    @Test
    void importCsvResuelveGradoPorNombreYNormalizaSiglas() {
        Persona admin = persona(1L, "admin", Usuarios.Role.ROLE_ADMIN);
        when(personaRepository.findByUsername("admin")).thenReturn(Optional.of(admin));
        when(gradoRepository.findAll()).thenReturn(List.of(grado(1L, "Informática"), grado(2L, "Matemáticas")));

        String csv = "nombre;siglas;descripcion;url;aula;grado\n"
                + "Cálculo;calc;;;A1;Matemáticas\n"
                + "Redes;red;;;;\n";
        List<AsignaturaDTO> result = service.importFromCsv(
                new ByteArrayInputStream(csv.getBytes(StandardCharsets.UTF_8)), "admin");

        assertEquals(2, result.size());
        assertEquals("CALC", result.get(0).getSiglas());
        assertEquals(2L, result.get(0).getGradoId());
        assertEquals(1L, result.get(1).getGradoId()); // grado por defecto
    }

    @Test
    void importCsvSinSiglasIndicaLaLinea() {
        Persona admin = persona(1L, "admin", Usuarios.Role.ROLE_ADMIN);
        when(personaRepository.findByUsername("admin")).thenReturn(Optional.of(admin));
        when(gradoRepository.findAll()).thenReturn(List.of(grado(1L, "Informática")));

        String csv = "nombre;siglas\nRedes;RED\nSin siglas;\n";
        RuntimeException ex = assertThrows(RuntimeException.class, () -> service.importFromCsv(
                new ByteArrayInputStream(csv.getBytes(StandardCharsets.UTF_8)), "admin"));

        assertTrue(ex.getMessage().contains("línea 3"));
        verify(asignaturaRepository, never()).saveAll(anyList());
    }

    @Test
    void findMineDevuelveTodasParaAdmin() {
        Persona admin = persona(1L, "admin", Usuarios.Role.ROLE_ADMIN);
        when(personaRepository.findByUsername("admin")).thenReturn(Optional.of(admin));
        when(asignaturaRepository.findAll()).thenReturn(List.of(asignatura));

        assertEquals(1, service.findMine("admin").size());
        verify(asignaturaRepository, never()).findByMiembro(any());
    }
}
