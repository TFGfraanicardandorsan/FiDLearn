package com.fadd.repository;

import com.fadd.models.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findByUsernameOrderByTimestampDesc(String username);
    List<AuditLog> findByActionOrderByTimestampDesc(String action);
    List<AuditLog> findByTimestampBetweenOrderByTimestampDesc(LocalDateTime from, LocalDateTime to);
    List<AuditLog> findTop100ByOrderByTimestampDesc();

    /** Último acceso correcto de cada usuario (login con contraseña o SSO). */
    @org.springframework.data.jpa.repository.Query("SELECT a.username, MAX(a.timestamp) FROM AuditLog a "
            + "WHERE a.action IN ('LOGIN', 'LOGIN_SSO', 'REGISTER') AND a.result = com.fadd.models.AuditLog.AuditResult.SUCCESS "
            + "GROUP BY a.username")
    List<Object[]> findUltimoAccesoPorUsuario();
    long countByUsernameAndActionAndResultAndTimestampAfter(
            String username, String action, AuditLog.AuditResult result, LocalDateTime after);
}
