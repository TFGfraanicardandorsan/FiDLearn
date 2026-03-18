package com.fadd.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.fadd.models.Salas;

import java.util.List;
import java.util.Optional;

@Repository
public interface SalasRepository extends JpaRepository<Salas, Long> {

    List<Salas> findByAsignaturaId(Long asignaturaId);

    List<Salas> findByAsignaturaIdAndEsSalaProfesorTrue(Long asignaturaId);

    Optional<Salas> findBySalaId(String salaId);

}
