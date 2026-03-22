package com.fadd.repository;

import com.fadd.models.IncidenciaComentario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IncidenciaComentarioRepository extends JpaRepository<IncidenciaComentario, Long> {
    List<IncidenciaComentario> findByIncidenciaIdOrderByCreatedAtAsc(Long incidenciaId);
}
