package com.fadd.controller;

import com.fadd.config.WebSocketEventListener;
import com.fadd.dto.MensajeDTO;
import com.fadd.repository.PersonaRepository;
import com.fadd.service.MensajeService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/mensajes")
public class MensajeController {

    private final MensajeService mensajeService;
    private final PersonaRepository personaRepository;
    private final WebSocketEventListener webSocketEventListener;

    public MensajeController(MensajeService mensajeService,
                             PersonaRepository personaRepository,
                             WebSocketEventListener webSocketEventListener) {
        this.mensajeService = mensajeService;
        this.personaRepository = personaRepository;
        this.webSocketEventListener = webSocketEventListener;
    }

    @GetMapping
    public ResponseEntity<List<MensajeDTO>> getMisMensajes(Authentication auth) {
        var persona = personaRepository.findByUsername(auth.getName())
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        return ResponseEntity.ok(mensajeService.getMensajesUsuario(persona.getId()));
    }

    @GetMapping("/conversacion/{userId}")
    public ResponseEntity<List<MensajeDTO>> getConversacion(
            @PathVariable Long userId, Authentication auth) {
        var persona = personaRepository.findByUsername(auth.getName())
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        return ResponseEntity.ok(mensajeService.getConversacion(persona.getId(), userId));
    }

    @GetMapping("/grupo/{grupoId}")
    public ResponseEntity<List<MensajeDTO>> getMensajesGrupo(@PathVariable Long grupoId, Authentication auth) {
        var persona = personaRepository.findByUsername(auth.getName())
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        return ResponseEntity.ok(mensajeService.getMensajesGrupo(grupoId, persona.getId()));
    }

    @GetMapping("/no-leidos/count")
    public ResponseEntity<Map<String, Long>> countNoLeidos(Authentication auth) {
        var persona = personaRepository.findByUsername(auth.getName())
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        return ResponseEntity.ok(Map.of("count", mensajeService.countNoLeidos(persona.getId())));
    }

    @PostMapping
    public ResponseEntity<MensajeDTO> enviar(@Valid @RequestBody MensajeDTO dto, Authentication auth) {
        return ResponseEntity.ok(mensajeService.enviarMensaje(dto, auth.getName()));
    }

    @PatchMapping("/conversacion/{userId}/leer")
    public ResponseEntity<Void> marcarLeidos(@PathVariable Long userId, Authentication auth) {
        var persona = personaRepository.findByUsername(auth.getName())
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        mensajeService.marcarLeidos(persona.getId(), userId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/online")
    public ResponseEntity<Set<Long>> getOnlineUsers() {
        return ResponseEntity.ok(webSocketEventListener.getOnlineUsers());
    }
}
