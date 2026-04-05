package com.fadd.repository;

import com.fadd.models.SolicitudTutoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SolicitudTutoriaRepository extends JpaRepository<SolicitudTutoria, Long> {

    List<SolicitudTutoria> findByEstudianteId(Long estudianteId);

    List<SolicitudTutoria> findByHorarioId(Long horarioId);

    List<SolicitudTutoria> findByHorarioAsignaturaId(Long asignaturaId);

    List<SolicitudTutoria> findByHorarioProfesorId(Long profesorId);
}
