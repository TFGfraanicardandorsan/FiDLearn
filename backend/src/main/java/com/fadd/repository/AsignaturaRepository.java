package com.fadd.repository;

import com.fadd.models.Asignatura;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AsignaturaRepository extends JpaRepository<Asignatura, Long> {
    List<Asignatura> findByGradoId(Long gradoId);
    List<Asignatura> findByNombreContainingIgnoreCase(String nombre);
    List<Asignatura> findByNombreContainingIgnoreCaseOrSiglasContainingIgnoreCase(String nombre, String siglas);

    /** Asignaturas en las que la persona es profesora o está matriculada. */
    @Query("SELECT DISTINCT a FROM Asignatura a LEFT JOIN a.profesores p LEFT JOIN a.estudiantes e "
            + "WHERE p.id = :personaId OR e.id = :personaId")
    List<Asignatura> findByMiembro(@Param("personaId") Long personaId);
}
