package com.fadd.repository;

import com.fadd.models.ForoRespuesta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ForoRespuestaRepository extends JpaRepository<ForoRespuesta, Long> {
    List<ForoRespuesta> findByTemaIdOrderByFechaCreacionAsc(Long temaId);
    long countByAutorId(Long autorId);
}
