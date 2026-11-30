package com.fadd.seguimiento;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AlertaConfigRepository extends JpaRepository<AlertaConfig, Long> {
    /** La configuración de la institución activa (el filtro de tenant ya la acota). */
    Optional<AlertaConfig> findFirstByOrderByIdAsc();
}
