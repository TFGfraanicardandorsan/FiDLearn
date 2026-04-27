package com.fadd.controller;

import com.fadd.dto.ChatGrupoDTO;
import com.fadd.dto.CreateChatGrupoDTO;
import com.fadd.repository.PersonaRepository;
import com.fadd.service.ChatGrupoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat-grupos")
public class ChatGrupoController {

    private final ChatGrupoService chatGrupoService;
    private final PersonaRepository personaRepository;

    public ChatGrupoController(ChatGrupoService chatGrupoService, PersonaRepository personaRepository) {
        this.chatGrupoService = chatGrupoService;
        this.personaRepository = personaRepository;
    }

    @GetMapping
    public ResponseEntity<List<ChatGrupoDTO>> getMisGrupos(Authentication auth) {
        var persona = personaRepository.findByUsername(auth.getName())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        return ResponseEntity.ok(chatGrupoService.getGruposDeUsuario(persona.getId()));
    }

    @PostMapping
    public ResponseEntity<ChatGrupoDTO> crearGrupo(@Valid @RequestBody CreateChatGrupoDTO dto, Authentication auth) {
        return ResponseEntity.ok(chatGrupoService.crearGrupo(dto, auth.getName()));
    }
}
