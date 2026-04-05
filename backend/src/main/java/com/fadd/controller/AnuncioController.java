package com.fadd.controller;

import com.fadd.dto.AnuncioDTO;
import com.fadd.service.AnuncioService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/anuncios")
public class AnuncioController {

    /**
     * Crear un anuncio agrupado.
     * Ejemplos de payload:
     *
     * General (solo admin):
     * {
     *   "titulo": "Aviso general",
     *   "contenido": "Mensaje para todos los usuarios",
     *   "esGeneral": true
     * }
     *
     * Para un grado (solo coordinador de grado o admin):
     * {
     *   "titulo": "Aviso para grado",
     *   "contenido": "Mensaje para el grado X",
     *   "gradoId": 1
     * }
     *
     * Para una asignatura (solo coordinador de asignatura o admin):
     * {
     *   "titulo": "Aviso para asignatura",
     *   "contenido": "Mensaje para la asignatura Y",
     *   "asignaturaId": 2
     * }
     *
     * Para un grupo (solo coordinador de asignatura o admin):
     * {
     *   "titulo": "Aviso para grupo",
     *   "contenido": "Mensaje para el grupo Z",
     *   "grupoId": 3
     * }
     */

    private final AnuncioService anuncioService;

    public AnuncioController(AnuncioService anuncioService) {
        this.anuncioService = anuncioService;
    }


    @GetMapping("/asignatura/{asignaturaId}")
    public ResponseEntity<List<AnuncioDTO>> findByAsignatura(@PathVariable Long asignaturaId) {
        return ResponseEntity.ok(anuncioService.findByAsignatura(asignaturaId));
    }

    /**
     * Obtener todos los anuncios relevantes para el usuario autenticado (general, grados, asignaturas, grupos)
     */
    @GetMapping("/mis-anuncios")
    public ResponseEntity<List<AnuncioDTO>> findAllForCurrentUser(Authentication auth) {
        return ResponseEntity.ok(anuncioService.findAllForUser(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AnuncioDTO> findById(@PathVariable Long id) {
        return ResponseEntity.ok(anuncioService.findById(id));
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    @PostMapping
    public ResponseEntity<AnuncioDTO> create(@Valid @RequestBody AnuncioDTO dto, Authentication auth) {
        return ResponseEntity.ok(anuncioService.create(dto, auth.getName()));
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        anuncioService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
