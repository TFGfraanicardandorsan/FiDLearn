package com.fadd.controller;

import com.fadd.dto.MensajeDTO;
import com.fadd.repository.PersonaRepository;
import com.fadd.repository.ChatGrupoRepository;
import com.fadd.models.ChatGrupo;
import com.fadd.service.MensajeService;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
public class ChatWebSocketController {

    private final MensajeService mensajeService;
    private final SimpMessagingTemplate messagingTemplate;
    private final PersonaRepository personaRepository;
    private final ChatGrupoRepository chatGrupoRepository;

    public ChatWebSocketController(MensajeService mensajeService,
                                   SimpMessagingTemplate messagingTemplate,
                                   PersonaRepository personaRepository,
                                   ChatGrupoRepository chatGrupoRepository) {
        this.mensajeService = mensajeService;
        this.messagingTemplate = messagingTemplate;
        this.personaRepository = personaRepository;
        this.chatGrupoRepository = chatGrupoRepository;
    }

    /**
     * Recibe un mensaje del cliente via STOMP y lo persiste,
     * luego lo reenvía al destinatario en tiempo real.
     * Cliente envía a: /app/chat.send
     */
    @MessageMapping("/chat.send")
    public void sendMessage(@Payload MensajeDTO dto, Principal principal) {
        if (principal == null) return;

        // Persistir el mensaje usando el servicio existente
        MensajeDTO saved = mensajeService.enviarMensaje(dto, principal.getName());

        if (saved.getChatGrupoId() != null) {
            // Group message: broadcast to all group members except sender
            ChatGrupo grupo = chatGrupoRepository.findByIdWithMiembros(saved.getChatGrupoId()).orElse(null);
            if (grupo != null) {
                for (com.fadd.models.Persona miembro : grupo.getMiembros()) {
                    if (!miembro.getUsername().equals(principal.getName())) {
                        messagingTemplate.convertAndSendToUser(
                            miembro.getUsername(),
                            "/queue/chat",
                            saved
                        );
                    }
                }
            }
        } else {
            // 1-to-1: send to recipient
            String destinatarioUsername = personaRepository.findById(saved.getDestinatarioId())
                .map(p -> p.getUsername())
                .orElse(null);

            if (destinatarioUsername != null) {
                messagingTemplate.convertAndSendToUser(
                    destinatarioUsername,
                    "/queue/chat",
                    saved
                );
            }
        }

        // Enviar confirmación al remitente
        messagingTemplate.convertAndSendToUser(
            principal.getName(),
            "/queue/chat",
            saved
        );
    }

    /**
     * Indicador de "escribiendo..."
     * Cliente envía a: /app/chat.typing
     * Soporta tanto chats 1-to-1 como grupos.
     */
    @MessageMapping("/chat.typing")
    public void typing(@Payload TypingIndicator indicator, Principal principal) {
        if (principal == null) return;

        if (indicator.getChatGrupoId() != null) {
            // Group typing: broadcast to all group members except sender
            ChatGrupo grupo = chatGrupoRepository.findByIdWithMiembros(indicator.getChatGrupoId()).orElse(null);
            if (grupo != null) {
                for (com.fadd.models.Persona miembro : grupo.getMiembros()) {
                    if (!miembro.getUsername().equals(principal.getName())) {
                        messagingTemplate.convertAndSendToUser(
                            miembro.getUsername(),
                            "/queue/typing",
                            indicator
                        );
                    }
                }
            }
        } else if (indicator.getDestinatarioId() != null) {
            // 1-to-1 typing
            String destinatarioUsername = personaRepository.findById(indicator.getDestinatarioId())
                .map(p -> p.getUsername())
                .orElse(null);

            if (destinatarioUsername != null) {
                messagingTemplate.convertAndSendToUser(
                    destinatarioUsername,
                    "/queue/typing",
                    indicator
                );
            }
        }
    }

    /**
     * Marcar mensajes como leídos (doble check azul)
     * Cliente envía a: /app/chat.read
     */
    @MessageMapping("/chat.read")
    public void markRead(@Payload ReadReceipt receipt, Principal principal) {
        if (principal == null) return;

        mensajeService.marcarLeidos(receipt.getLectorId(), receipt.getConversacionUserId());

        String otherUsername = personaRepository.findById(receipt.getConversacionUserId())
            .map(p -> p.getUsername())
            .orElse(null);

        if (otherUsername != null) {
            messagingTemplate.convertAndSendToUser(
                otherUsername,
                "/queue/read",
                receipt
            );
        }
    }

    // ---------- Inner DTOs ----------

    public static class TypingIndicator {
        private Long remitenteId;
        private String remitenteNombre;
        private Long destinatarioId;
        private Long chatGrupoId;

        public Long getRemitenteId() { return remitenteId; }
        public void setRemitenteId(Long remitenteId) { this.remitenteId = remitenteId; }
        public String getRemitenteNombre() { return remitenteNombre; }
        public void setRemitenteNombre(String remitenteNombre) { this.remitenteNombre = remitenteNombre; }
        public Long getDestinatarioId() { return destinatarioId; }
        public void setDestinatarioId(Long destinatarioId) { this.destinatarioId = destinatarioId; }
        public Long getChatGrupoId() { return chatGrupoId; }
        public void setChatGrupoId(Long chatGrupoId) { this.chatGrupoId = chatGrupoId; }
    }

    public static class ReadReceipt {
        private Long lectorId;
        private Long conversacionUserId;

        public Long getLectorId() { return lectorId; }
        public void setLectorId(Long lectorId) { this.lectorId = lectorId; }
        public Long getConversacionUserId() { return conversacionUserId; }
        public void setConversacionUserId(Long conversacionUserId) { this.conversacionUserId = conversacionUserId; }
    }
}
