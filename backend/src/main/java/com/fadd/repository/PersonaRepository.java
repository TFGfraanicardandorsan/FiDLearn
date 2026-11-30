package com.fadd.repository;

import com.fadd.models.Persona;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PersonaRepository extends JpaRepository<Persona, Long> {
    Optional<Persona> findByEmail(String email);
    Optional<Persona> findByEmailIgnoreCase(String email);
    Optional<Persona> findByUsername(String username);
    boolean existsByEmail(String email);
    List<Persona> findByNombreContainingIgnoreCase(String nombre);
    List<Persona> findByApellidoContainingIgnoreCase(String apellido);

    // Personas por asignatura (inscritas / profesores)
    List<Persona> findByAsignaturasInscritas_Id(Long asignaturaId);
    List<Persona> findByAsignaturasComoProfesor_Id(Long asignaturaId);

    // Personas por grado (estudiantes o profesores en asignaturas del grado)
    List<Persona> findDistinctByAsignaturasInscritas_Grado_Id(Long gradoId);
    List<Persona> findDistinctByAsignaturasComoProfesor_Grado_Id(Long gradoId);

    // Personas directamente asignadas al grado
    List<Persona> findByGradoId(Long gradoId);
}
