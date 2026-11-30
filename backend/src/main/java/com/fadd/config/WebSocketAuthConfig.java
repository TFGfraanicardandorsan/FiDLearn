package com.fadd.config;

import com.fadd.security.JwtUtil;
import com.fadd.security.CustomUserDetailsService;
import com.fadd.tenant.TenantContext;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageHandler;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ExecutorChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.util.Map;

@Configuration
@Order(Ordered.HIGHEST_PRECEDENCE + 99)
public class WebSocketAuthConfig implements WebSocketMessageBrokerConfigurer {

    /** Atributo de la sesión STOMP donde guardamos la institución del usuario conectado. */
    static final String TENANT_ATTRIBUTE = "fidlearn.tenant";

    private final JwtUtil jwtUtil;
    private final CustomUserDetailsService userDetailsService;

    public WebSocketAuthConfig(JwtUtil jwtUtil, CustomUserDetailsService userDetailsService) {
        this.jwtUtil = jwtUtil;
        this.userDetailsService = userDetailsService;
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ExecutorChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
                if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
                    String authHeader = accessor.getFirstNativeHeader("Authorization");
                    if (authHeader != null && authHeader.startsWith("Bearer ")) {
                        String token = authHeader.substring(7);
                        try {
                            String tenant = jwtUtil.extractTenant(token);
                            String tenantId = tenant != null ? tenant : TenantContext.DEFAULT_TENANT;
                            String username = jwtUtil.extractUsername(token);
                            // El usuario se busca dentro de su institución
                            UserDetails userDetails = TenantContext.callAs(tenantId,
                                    () -> userDetailsService.loadUserByUsername(username));
                            if (jwtUtil.validateToken(token, userDetails)) {
                                UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                                        userDetails, null, userDetails.getAuthorities());
                                auth.setDetails(tenantId); // institución, para los listeners de sesión
                                accessor.setUser(auth);
                                Map<String, Object> attrs = accessor.getSessionAttributes();
                                if (attrs != null) attrs.put(TENANT_ATTRIBUTE, tenantId);
                            }
                        } catch (Exception e) {
                            // Token inválido — no autenticar
                        }
                    }
                }
                return message;
            }

            /** Cada mensaje se procesa con la institución de la sesión que lo envió. */
            @Override
            public Message<?> beforeHandle(Message<?> message, MessageChannel channel, MessageHandler handler) {
                Map<String, Object> attrs = SimpMessageHeaderAccessor.getSessionAttributes(message.getHeaders());
                Object tenant = attrs != null ? attrs.get(TENANT_ATTRIBUTE) : null;
                if (tenant instanceof String t) TenantContext.set(t);
                return message;
            }

            @Override
            public void afterMessageHandled(Message<?> message, MessageChannel channel, MessageHandler handler, Exception ex) {
                TenantContext.clear();
            }
        });
    }
}
