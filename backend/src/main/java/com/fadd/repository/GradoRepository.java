package com.fadd.repository;

import com.fadd.models.Grado;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface GradoRepository extends JpaRepository<Grado, Long> {
    Optional<Grado> findByNombreIgnoreCase(String nombre);
    org.springframework.data.domain.Page<Grado> findByNombreContainingIgnoreCaseAndCentroImparticionContainingIgnoreCase(String nombre, String centro, org.springframework.data.domain.Pageable pageable);

    @org.springframework.data.jpa.repository.Query("select distinct g.centroImparticion from Grado g where g.centroImparticion is not null")
    java.util.List<String> findDistinctCentroImparticion();
}
