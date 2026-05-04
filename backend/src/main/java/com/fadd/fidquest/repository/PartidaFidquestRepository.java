package com.fadd.fidquest.repository;

import com.fadd.fidquest.entity.PartidaFidquest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PartidaFidquestRepository extends JpaRepository<PartidaFidquest, Long> {

    List<PartidaFidquest> findByJugadorIdOrderByFechaInicioDesc(Long jugadorId);
}