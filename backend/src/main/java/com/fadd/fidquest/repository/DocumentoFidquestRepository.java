package com.fadd.fidquest.repository;

import com.fadd.fidquest.entity.DocumentoFidquest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DocumentoFidquestRepository extends JpaRepository<DocumentoFidquest, Long> {

    Optional<DocumentoFidquest> findByHashSha256(String hashSha256);
}