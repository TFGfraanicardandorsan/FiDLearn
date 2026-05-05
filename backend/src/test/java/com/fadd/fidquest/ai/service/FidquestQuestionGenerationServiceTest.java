package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.config.FidquestAiProperties;
import com.fadd.fidquest.entity.DocumentoFidquest;
import com.fadd.fidquest.enums.DificultadFidquest;
import com.fadd.fidquest.enums.EstadoIndexacionFidquest;
import com.fadd.fidquest.repository.ChunkFidquestRepository;
import com.fadd.fidquest.repository.DocumentoFidquestRepository;
import com.fadd.fidquest.service.FidquestOperationalMetricsService;
import org.junit.jupiter.api.Test;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.springframework.ai.vectorstore.VectorStore;

import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class FidquestQuestionGenerationServiceTest {

    @Test
    void rejectsGenerationWhenDocumentIsNotIndexed() {
        DocumentoFidquest documento = new DocumentoFidquest();
        documento.setId(7L);
        documento.setEstadoIndexacion(EstadoIndexacionFidquest.PENDIENTE);

        FidquestVectorIndexService vectorIndexService = new FidquestVectorIndexService(
            vectorStoreProxy(),
            new FidquestChunkDocumentMapper(),
            chunkRepositoryProxy(),
            new FidquestAiProperties()
        );

        FidquestQuestionGenerationService service = new FidquestQuestionGenerationService(
                null,
            vectorIndexService,
                new FidquestAiProperties(),
                new FidquestQuestionDraftMapper(),
            new FidquestQuestionResponseParser(),
            repositoryProxy(documento),
            new FidquestOperationalMetricsService(new SimpleMeterRegistry())
        );

        IllegalStateException exception = assertThrows(IllegalStateException.class,
                () -> service.generateQuestions(7L, "tema", DificultadFidquest.MEDIA, 1));

        assertEquals("No se puede hacer retrieval sin un documento indexado o parcialmente indexado", exception.getMessage());
    }

    private static VectorStore vectorStoreProxy() {
        ClassLoader classLoader = FidquestQuestionGenerationServiceTest.class.getClassLoader();
        Class<?> vectorStoreInterface = org.springframework.ai.vectorstore.VectorStore.class;
        InvocationHandler handler = new InvocationHandler() {
            @Override
            public Object invoke(Object proxy, Method method, Object[] args) {
                if ("similaritySearch".equals(method.getName())) {
                    return List.of();
                }
                return switch (method.getReturnType().getName()) {
                    case "boolean" -> false;
                    case "int", "short", "byte", "long", "float", "double" -> 0;
                    default -> null;
                };
            }
        };
        return (VectorStore) Proxy.newProxyInstance(classLoader, new Class<?>[]{vectorStoreInterface}, handler);
    }

    private static DocumentoFidquestRepository repositoryProxy(DocumentoFidquest documento) {
        ClassLoader classLoader = FidquestQuestionGenerationServiceTest.class.getClassLoader();
        InvocationHandler handler = new InvocationHandler() {
            @Override
            public Object invoke(Object proxy, Method method, Object[] args) {
                if ("findById".equals(method.getName())) {
                    return Optional.of(documento);
                }
                return switch (method.getReturnType().getName()) {
                    case "boolean" -> false;
                    case "int", "short", "byte", "long", "float", "double" -> 0;
                    default -> null;
                };
            }
        };
        return (DocumentoFidquestRepository) Proxy.newProxyInstance(classLoader,
                new Class<?>[]{DocumentoFidquestRepository.class},
                handler);
    }

    private static ChunkFidquestRepository chunkRepositoryProxy() {
        ClassLoader classLoader = FidquestQuestionGenerationServiceTest.class.getClassLoader();
        InvocationHandler handler = new InvocationHandler() {
            @Override
            public Object invoke(Object proxy, Method method, Object[] args) {
                if ("findByDocumentoIdOrderByIndiceChunkAsc".equals(method.getName())) {
                    return List.of();
                }
                return switch (method.getReturnType().getName()) {
                    case "boolean" -> false;
                    case "int", "short", "byte", "long", "float", "double" -> 0;
                    default -> null;
                };
            }
        };
        return (ChunkFidquestRepository) Proxy.newProxyInstance(classLoader,
                new Class<?>[]{ChunkFidquestRepository.class},
                handler);
    }
}