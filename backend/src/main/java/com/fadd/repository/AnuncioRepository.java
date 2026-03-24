package com.fadd.repository;

import com.fadd.models.Anuncio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnuncioRepository extends JpaRepository<Anuncio, Long> {
    List<Anuncio> findByAsignaturaIdOrderByFechaCreacionDesc(Long asignaturaId);
    List<Anuncio> findByEsGeneralTrueOrderByFechaCreacionDesc();
    List<Anuncio> findByGradoIdInOrderByFechaCreacionDesc(List<Long> gradoIds);
    List<Anuncio> findByAsignaturaIdInOrderByFechaCreacionDesc(List<Long> asignaturaIds);
    List<Anuncio> findByGrupoIdInOrderByFechaCreacionDesc(List<Long> grupoIds);
}
