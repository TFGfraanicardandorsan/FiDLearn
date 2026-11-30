package com.fadd.fidlearn;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;


@SpringBootApplication(scanBasePackages = "com.fadd", excludeName = {
		"org.springframework.ai.model.ollama.autoconfigure.OllamaChatAutoConfiguration",
		"org.springframework.ai.model.ollama.autoconfigure.OllamaEmbeddingAutoConfiguration",
		"org.springframework.ai.vectorstore.pgvector.autoconfigure.PgVectorStoreAutoConfiguration" })
@EntityScan(basePackages = {"com.fadd.models", "com.fadd.fidquest.entity", "com.fadd.seguimiento"})
@EnableJpaRepositories(basePackages = {"com.fadd.repository", "com.fadd.fidquest.repository", "com.fadd.seguimiento"})

public class FidlearnApplication {

	public static void main(String[] args) {
		SpringApplication.run(FidlearnApplication.class, args);
	}

}
