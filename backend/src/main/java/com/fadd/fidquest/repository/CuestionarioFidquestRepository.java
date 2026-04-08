package com.fadd.fidquest.repository;

import com.fadd.fidquest.entity.CuestionarioFidquest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CuestionarioFidquestRepository extends JpaRepository<CuestionarioFidquest, Long> {

    List<CuestionarioFidquest> findByDocumentoIdAndActivoTrueOrderByFechaGeneracionDesc(Long documentoId);

    List<CuestionarioFidquest> findByDocumentoIdOrderByFechaGeneracionDesc(Long documentoId);
}