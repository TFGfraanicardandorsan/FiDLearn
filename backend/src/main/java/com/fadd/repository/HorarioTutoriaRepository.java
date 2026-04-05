package com.fadd.repository;

import com.fadd.models.HorarioTutoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HorarioTutoriaRepository extends JpaRepository<HorarioTutoria, Long> {

    List<HorarioTutoria> findByAsignaturaId(Long asignaturaId);

    List<HorarioTutoria> findByProfesorId(Long profesorId);
}
