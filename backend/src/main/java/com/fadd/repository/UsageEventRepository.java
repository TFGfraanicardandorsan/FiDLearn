package com.fadd.repository;

import com.fadd.enums.UsageEventType;
import com.fadd.models.UsageEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

@Repository
public interface UsageEventRepository extends JpaRepository<UsageEvent, Long> {
	List<UsageEvent> findByCreatedAtBetween(Instant from, Instant to, Pageable pageable);

	List<UsageEvent> findByCampaignIgnoreCaseAndCreatedAtBetween(String campaign, Instant from, Instant to, Pageable pageable);

	List<UsageEvent> findBySessionIdAndCreatedAtBetween(String sessionId, Instant from, Instant to, Pageable pageable);

	List<UsageEvent> findByPartidaIdAndCreatedAtBetween(Long partidaId, Instant from, Instant to, Pageable pageable);

	List<UsageEvent> findBySessionIdAndPartidaIdAndCreatedAtBetween(String sessionId, Long partidaId, Instant from,
													 Instant to, Pageable pageable);

	List<UsageEvent> findByCampaignIgnoreCaseAndSessionIdAndCreatedAtBetween(String campaign, String sessionId,
													 Instant from, Instant to, Pageable pageable);

	List<UsageEvent> findByCampaignIgnoreCaseAndPartidaIdAndCreatedAtBetween(String campaign, Long partidaId,
													 Instant from, Instant to, Pageable pageable);

	List<UsageEvent> findByCampaignIgnoreCaseAndSessionIdAndPartidaIdAndCreatedAtBetween(String campaign,
																			 String sessionId, Long partidaId,
																			 Instant from, Instant to, Pageable pageable);

	long countByCreatedAtBetween(Instant from, Instant to);

	long countByCampaignIgnoreCaseAndCreatedAtBetween(String campaign, Instant from, Instant to);

	long countDistinctUsernameByCreatedAtBetween(Instant from, Instant to);

	long countDistinctUsernameByCampaignIgnoreCaseAndCreatedAtBetween(String campaign, Instant from, Instant to);

	long countByEventTypeAndCreatedAtBetween(UsageEventType eventType, Instant from, Instant to);

	long countByEventTypeAndCampaignIgnoreCaseAndCreatedAtBetween(UsageEventType eventType, String campaign,
																  Instant from, Instant to);

	long countDistinctSessionIdByEventTypeAndCreatedAtBetween(UsageEventType eventType, Instant from, Instant to);

	long countDistinctSessionIdByEventTypeAndCampaignIgnoreCaseAndCreatedAtBetween(UsageEventType eventType,
																		   String campaign, Instant from, Instant to);
}
