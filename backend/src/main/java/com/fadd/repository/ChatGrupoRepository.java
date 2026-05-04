package com.fadd.repository;

import com.fadd.models.ChatGrupo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatGrupoRepository extends JpaRepository<ChatGrupo, Long> {

    @Query("SELECT cg FROM ChatGrupo cg JOIN cg.miembros m WHERE m.id = :userId ORDER BY cg.fechaCreacion DESC")
    List<ChatGrupo> findGruposByUsuarioId(@Param("userId") Long userId);

    @Query("SELECT cg FROM ChatGrupo cg LEFT JOIN FETCH cg.miembros WHERE cg.id = :id")
    Optional<ChatGrupo> findByIdWithMiembros(@Param("id") Long id);
}
