package com.fadd.fidquest.controller;

import com.fadd.fidquest.dto.ComodinPartidaFidquestView;
import com.fadd.fidquest.dto.PartidaFidquestView;
import com.fadd.fidquest.dto.RespuestaPartidaFidquestView;
import com.fadd.fidquest.enums.TipoComodinFidquest;
import com.fadd.fidquest.service.PartidaFidquestService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/fidquest/partidas")
public class PartidaFidquestController {

    private final PartidaFidquestService partidaService;

    public PartidaFidquestController(PartidaFidquestService partidaService) {
        this.partidaService = partidaService;
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR','ESTUDIANTE')")
    @PostMapping("/iniciar")
    public ResponseEntity<PartidaFidquestView> iniciarPartida(@RequestParam Long cuestionarioId,
                                                              Authentication authentication) {
        return ResponseEntity.ok(partidaService.iniciarPartida(authentication.getName(), cuestionarioId));
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR','ESTUDIANTE')")
    @PostMapping("/{partidaId}/responder")
    public ResponseEntity<RespuestaPartidaFidquestView> responderPregunta(@PathVariable Long partidaId,
                                                                           @RequestParam String opcionEtiqueta,
                                                                           @RequestParam(required = false) Long tiempoRespuestaMs) {
        return ResponseEntity.ok(partidaService.responderPregunta(partidaId, opcionEtiqueta, tiempoRespuestaMs));
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR','ESTUDIANTE')")
    @PostMapping("/{partidaId}/comodin")
    public ResponseEntity<ComodinPartidaFidquestView> usarComodin(@PathVariable Long partidaId,
                                                                  @RequestParam TipoComodinFidquest tipo) {
        return ResponseEntity.ok(partidaService.aplicarComodin(partidaId, tipo));
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR','ESTUDIANTE')")
    @PostMapping("/{partidaId}/plantarse")
    public ResponseEntity<PartidaFidquestView> plantarse(@PathVariable Long partidaId) {
        return ResponseEntity.ok(partidaService.plantarse(partidaId));
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR','ESTUDIANTE')")
    @PostMapping("/{partidaId}/fallar")
    public ResponseEntity<PartidaFidquestView> fallarPorTiempo(@PathVariable Long partidaId) {
        return ResponseEntity.ok(partidaService.fallarPorTiempo(partidaId));
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR','ESTUDIANTE')")
    @PostMapping("/{partidaId}/cerrar")
    public ResponseEntity<PartidaFidquestView> cerrar(@PathVariable Long partidaId) {
        return ResponseEntity.ok(partidaService.finalizarYCerrar(partidaId));
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR','ESTUDIANTE')")
    @GetMapping("/{partidaId}")
    public ResponseEntity<PartidaFidquestView> estado(@PathVariable Long partidaId) {
        return ResponseEntity.ok(partidaService.obtenerEstado(partidaId));
    }
}