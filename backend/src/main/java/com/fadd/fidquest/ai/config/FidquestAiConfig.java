package com.fadd.fidquest.ai.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.ollama.OllamaChatModel;
import org.springframework.ai.ollama.OllamaEmbeddingModel;
import org.springframework.ai.ollama.api.OllamaApi;
import org.springframework.ai.ollama.api.OllamaChatOptions;
import org.springframework.ai.ollama.api.OllamaEmbeddingOptions;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.pgvector.PgVectorStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.retry.annotation.EnableRetry;
import com.fadd.fidquest.service.FidquestOperationalMetricsService;

import javax.sql.DataSource;
import java.time.Duration;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
@EnableRetry
@EnableConfigurationProperties({FidquestAiProperties.class, FidquestIngestionProperties.class, FidquestPrewarmProperties.class})
public class FidquestAiConfig {

    @Bean
    public OllamaApi fidquestOllamaApi(
            @Value("${spring.ai.ollama.base-url:http://localhost:11434}") String baseUrl,
            @Value("${fidquest.ai.ollama-read-timeout:120s}") Duration readTimeout) {
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory();
        requestFactory.setReadTimeout(readTimeout);

        RestClient.Builder restClientBuilder = RestClient.builder()
                .requestFactory(requestFactory);

        return OllamaApi.builder()
                .baseUrl(baseUrl)
                .restClientBuilder(restClientBuilder)
                .build();
    }

    @Bean
    public EmbeddingModel fidquestEmbeddingModel(OllamaApi ollamaApi,
            FidquestOperationalMetricsService operationalMetricsService,
            @Value("${spring.ai.ollama.embedding.options.model:mxbai-embed-large}") String embeddingModel) {
        EmbeddingModel delegate = OllamaEmbeddingModel.builder()
                .ollamaApi(ollamaApi)
            .defaultOptions(OllamaEmbeddingOptions.builder().model(embeddingModel).build())
                .build();
        return FidquestEmbeddingModelTelemetry.decorate(delegate, operationalMetricsService);
    }

    @Bean
    public ChatModel fidquestChatModel(OllamaApi ollamaApi,
            @Value("${spring.ai.ollama.chat.options.model:mistral}") String chatModelName) {
        return OllamaChatModel.builder()
                .ollamaApi(ollamaApi)
            .defaultOptions(OllamaChatOptions.builder().model(chatModelName).build())
                .build();
    }

    @Bean
    public ChatClient fidquestChatClient(ChatModel fidquestChatModel) {
        return ChatClient.create(fidquestChatModel);
    }

    @Bean
    public VectorStore fidquestVectorStore(DataSource dataSource,
            EmbeddingModel fidquestEmbeddingModel,
            @Value("${spring.ai.vectorstore.pgvector.schema-name:public}") String schemaName,
            @Value("${spring.ai.vectorstore.pgvector.table-name:vector_store}") String tableName,
            @Value("${spring.ai.vectorstore.pgvector.dimensions:1024}") int dimensions,
            @Value("${spring.ai.vectorstore.pgvector.distance-type:COSINE_DISTANCE}") String distanceType,
            @Value("${spring.ai.vectorstore.pgvector.index-type:HNSW}") String indexType,
            @Value("${spring.ai.vectorstore.pgvector.initialize-schema:true}") boolean initializeSchema) {
        return PgVectorStore.builder(new JdbcTemplate(dataSource), fidquestEmbeddingModel)
                .schemaName(schemaName)
                .vectorTableName(tableName)
                .dimensions(dimensions)
                .distanceType(PgVectorStore.PgDistanceType.valueOf(distanceType))
                .indexType(PgVectorStore.PgIndexType.valueOf(indexType))
                .initializeSchema(initializeSchema)
                .build();
    }
}
