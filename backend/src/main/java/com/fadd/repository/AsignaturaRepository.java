package com.fadd.repository;

import com.fadd.models.Asignatura;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AsignaturaRepository extends JpaRepository<Asignatura, Long> {
    List<Asignatura> findByGradoId(Long gradoId);
    List<Asignatura> findByNombreContainingIgnoreCase(String nombre);
}
