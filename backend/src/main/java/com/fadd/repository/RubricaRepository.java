package com.fadd.repository;

import com.fadd.models.Rubrica;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RubricaRepository extends JpaRepository<Rubrica, Long> {

    Optional<Rubrica> findByTareaId(Long tareaId);
}
