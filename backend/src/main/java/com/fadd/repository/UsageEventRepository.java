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

	long countByCreatedAtBetween(Instant from, Instant to);

	long countByCampaignIgnoreCaseAndCreatedAtBetween(String campaign, Instant from, Instant to);

	long countDistinctUsernameByCreatedAtBetween(Instant from, Instant to);

	long countDistinctUsernameByCampaignIgnoreCaseAndCreatedAtBetween(String campaign, Instant from, Instant to);

	long countByEventTypeAndCreatedAtBetween(UsageEventType eventType, Instant from, Instant to);

	long countByEventTypeAndCampaignIgnoreCaseAndCreatedAtBetween(UsageEventType eventType, String campaign,
																  Instant from, Instant to);
}
