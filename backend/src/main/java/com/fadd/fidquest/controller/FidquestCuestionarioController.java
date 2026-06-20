package com.fadd.fidquest.controller;

import com.fadd.fidquest.dto.CrearCuestionarioFidquestRequest;
import com.fadd.fidquest.dto.CuestionarioFidquestView;
import com.fadd.fidquest.service.FidquestCuestionarioService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/fidquest/cuestionarios")
public class FidquestCuestionarioController {

    private final FidquestCuestionarioService cuestionarioService;

    public FidquestCuestionarioController(FidquestCuestionarioService cuestionarioService) {
        this.cuestionarioService = cuestionarioService;
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR', 'ESTUDIANTE')")
    @PostMapping
    public ResponseEntity<CuestionarioFidquestView> crear(@RequestBody CrearCuestionarioFidquestRequest request) {
        return ResponseEntity.ok(cuestionarioService.crearCuestionario(request));
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR','ESTUDIANTE')")
    @GetMapping("/documento/{documentoId}")
    public ResponseEntity<List<CuestionarioFidquestView>> listarPorDocumento(@PathVariable Long documentoId) {
        return ResponseEntity.ok(cuestionarioService.getByDocumentoId(documentoId));
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR','ESTUDIANTE')")
    @GetMapping("/{id}")
    public ResponseEntity<CuestionarioFidquestView> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(cuestionarioService.getById(id));
    }
}