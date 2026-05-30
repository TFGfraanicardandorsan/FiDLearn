package com.fadd.repository;

import com.fadd.models.MagicLinkToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Optional;

@Repository
public interface MagicLinkTokenRepository extends JpaRepository<MagicLinkToken, Long> {
    Optional<MagicLinkToken> findByTokenHash(String tokenHash);

    Optional<MagicLinkToken> findByTokenHashAndUsedAtIsNullAndExpiresAtAfter(String tokenHash, Instant now);

    Optional<MagicLinkToken> findTopByUsedByOrderByUsedAtDesc(String usedBy);
}
