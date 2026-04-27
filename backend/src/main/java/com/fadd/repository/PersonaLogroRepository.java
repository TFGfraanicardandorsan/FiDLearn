package com.fadd.repository;

import com.fadd.models.PersonaLogro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PersonaLogroRepository extends JpaRepository<PersonaLogro, Long> {
    boolean existsByPersonaIdAndLogroId(Long personaId, Long logroId);
}
