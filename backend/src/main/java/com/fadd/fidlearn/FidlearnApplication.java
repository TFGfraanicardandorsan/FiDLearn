package com.fadd.fidlearn;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;


@SpringBootApplication(scanBasePackages = "com.fadd")
@EntityScan(basePackages = "com.fadd.models")
@EnableJpaRepositories(basePackages = "com.fadd.repository")

public class FidlearnApplication {

	public static void main(String[] args) {
		SpringApplication.run(FidlearnApplication.class, args);
	}

}
