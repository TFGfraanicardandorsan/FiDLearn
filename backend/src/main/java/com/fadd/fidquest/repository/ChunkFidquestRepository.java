package com.fadd.fidquest.repository;

import com.fadd.fidquest.entity.ChunkFidquest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChunkFidquestRepository extends JpaRepository<ChunkFidquest, Long> {

    List<ChunkFidquest> findByDocumentoIdOrderByIndiceChunkAsc(Long documentoId);
}