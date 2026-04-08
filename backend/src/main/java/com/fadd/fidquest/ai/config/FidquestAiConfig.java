package com.fadd.fidquest.ai.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.retry.annotation.EnableRetry;

@Configuration
@EnableRetry
@EnableConfigurationProperties({FidquestAiProperties.class, FidquestIngestionProperties.class, FidquestPrewarmProperties.class})
public class FidquestAiConfig {

    @Bean
    public ChatClient fidquestChatClient(ChatClient.Builder builder) {
        return builder.build();
    }
}
