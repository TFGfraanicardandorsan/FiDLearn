package com.fadd.repository;

import com.fadd.models.Institucion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface InstitucionRepository extends JpaRepository<Institucion, String> {
    Optional<Institucion> findByDominioIgnoreCase(String dominio);
}
