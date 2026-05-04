package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.config.FidquestAiProperties;
import com.fadd.fidquest.enums.DificultadFidquest;
import com.fadd.fidquest.repository.ChunkFidquestRepository;
import org.junit.jupiter.api.Test;
import org.springframework.ai.vectorstore.VectorStore;

import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class FidquestVectorIndexServiceTest {

    @Test
    void rejectsSearchesWithoutDocumentId() {
        FidquestVectorIndexService service = new FidquestVectorIndexService(
                vectorStoreProxy(),
                new FidquestChunkDocumentMapper(),
            chunkRepositoryProxy(),
                new FidquestAiProperties()
        );

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class,
                () -> service.searchRelevantChunks(null, "tema", DificultadFidquest.MEDIA));

        assertEquals("documentId es obligatorio para el retrieval de FiDQuest", exception.getMessage());
    }

    private static VectorStore vectorStoreProxy() {
        ClassLoader classLoader = FidquestVectorIndexServiceTest.class.getClassLoader();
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

    private static ChunkFidquestRepository chunkRepositoryProxy() {
        ClassLoader classLoader = FidquestVectorIndexServiceTest.class.getClassLoader();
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