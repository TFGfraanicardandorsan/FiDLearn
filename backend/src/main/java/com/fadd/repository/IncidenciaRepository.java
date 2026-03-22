package com.fadd.repository;

import com.fadd.models.Incidencia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IncidenciaRepository extends JpaRepository<Incidencia, Long> {
    List<Incidencia> findByCreadorIdOrderByCreatedAtDesc(Long creadorId);
    List<Incidencia> findAllByOrderByCreatedAtDesc();
}
