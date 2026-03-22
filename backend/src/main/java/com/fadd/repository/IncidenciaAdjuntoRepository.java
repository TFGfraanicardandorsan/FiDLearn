package com.fadd.repository;

import com.fadd.models.IncidenciaAdjunto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface IncidenciaAdjuntoRepository extends JpaRepository<IncidenciaAdjunto, Long> {
}
