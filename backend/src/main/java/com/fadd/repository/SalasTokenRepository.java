package com.fadd.repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.fadd.models.SalasToken;

@Repository
public interface SalasTokenRepository extends JpaRepository<SalasToken, Long> {

    List<SalasToken> findBySalaId(Long salaId);

    Optional<SalasToken> findTopBySalaIdAndPersonaIdOrderByGeneradoEnDesc(Long salaId, Long personaId);

    List <SalasToken> findByPersonaIdAndExpiraEnAfter(Long personaId, Instant ahora);

}
