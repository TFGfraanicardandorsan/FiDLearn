package com.fadd.controller;

import com.fadd.models.AuditLog;
// import com.fadd.models.EstadoClase;
// import com.fadd.dto.ClaseDTO;
import com.fadd.service.AuditService;
import com.fadd.service.ClaseService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    // COMENTAR
    // private final ClaseService claseService;
    private final AuditService auditService;

    public AdminController(ClaseService claseService, AuditService auditService) {
        //this.claseService = claseService;
        this.auditService = auditService;
    }

    /** Cancel a fraudulent class – only ROLE_ADMIN (enforced by SecurityConfig URL rule). */
    // COMENTAR ELIMINAR NO TIENE SENTIDO CANCELAR CLASES
    // @PatchMapping("/clases/{id}/cancelar")
    // public ResponseEntity<ClaseDTO> cancelarClase(@PathVariable Long id) {
    //     return ResponseEntity.ok(claseService.updateEstado(id, EstadoClase.CANCELADA));
    // }

    /** View recent audit logs – admin only. */
    @GetMapping("/audit-logs")
    public ResponseEntity<List<AuditLog>> getAuditLogs() {
        return ResponseEntity.ok(auditService.getRecent());
    }

    /** View audit logs for a specific user. */
    @GetMapping("/audit-logs/user/{username}")
    public ResponseEntity<List<AuditLog>> getAuditLogsByUser(@PathVariable String username) {
        return ResponseEntity.ok(auditService.getByUser(username));
    }
}
