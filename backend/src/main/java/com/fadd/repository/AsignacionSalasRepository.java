package com.fadd.repository;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.fadd.models.AsignacionSalas;
import com.fadd.models.AsignacionSalas.EstadoAsignacion;

@Repository
public interface AsignacionSalasRepository extends JpaRepository<AsignacionSalas, Long> {

    List<AsignacionSalas> findBySalaId(Long salaId);
    Optional<AsignacionSalas> findBySalaIdAndPersonaId(Long salaId, Long personaId);

    List <AsignacionSalas> findByPersonaIdAndEstado(Long personaId, EstadoAsignacion estado);

    Optional<AsignacionSalas> findFirstBySalaIdAndModeradorTrue(Long salaId);

    List<AsignacionSalas> findBySalaIdIn(Collection<Long> salaIds);
    
}
