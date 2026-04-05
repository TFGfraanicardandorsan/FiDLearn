package com.fadd.controller;

import com.fadd.dto.*;
import com.fadd.service.SalasService;
import com.fadd.service.SalasTokenService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/salas")
public class SalasController {

    private final SalasService salasService;
    private final SalasTokenService salasTokenService;

    public SalasController(SalasService salasService, SalasTokenService salasTokenService) {
        this.salasService = salasService;
        this.salasTokenService = salasTokenService;
    }

    @GetMapping("/asignaturas/{asignaturaId}")
    public ResponseEntity<List<SalaDTO>> listarPorAsignatura(@PathVariable Long asignaturaId) {
        return ResponseEntity.ok(salasService.listarSalasPorAsignatura(asignaturaId));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<List<SalaDTO>> crearSalas(@Valid @RequestBody SalaCreateRequestDTO request) {
        return ResponseEntity.ok(salasService.crearSalasPorPorcentaje(request));
    }

    @PostMapping("/token")
    public ResponseEntity<SalaTokenResponse> generarToken(@Valid @RequestBody SalaTokenRequest request) {
        return ResponseEntity.ok(salasTokenService.generarToken(request));
    }

    @PostMapping("/token/join")
    public ResponseEntity<Void> marcarIngreso(@RequestParam Long salaId, @RequestParam Long personaId) {
        salasTokenService.marcarIngreso(salaId, personaId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/token/leave")
    public ResponseEntity<Void> marcarSalida(@RequestParam Long salaId, @RequestParam Long personaId) {
        salasTokenService.marcarSalida(salaId, personaId);
        return ResponseEntity.noContent().build();
    }
}
