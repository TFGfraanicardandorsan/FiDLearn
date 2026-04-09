package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.config.FidquestPrewarmProperties;
import com.fadd.fidquest.entity.CuestionarioFidquest;
import com.fadd.fidquest.entity.DocumentoFidquest;
import com.fadd.fidquest.repository.CuestionarioFidquestRepository;
import com.fadd.fidquest.service.FidquestOperationalMetricsService;
import com.fadd.fidquest.service.FidquestQuestionQueryBuilder;
import com.fadd.models.Asignatura;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.junit.jupiter.api.Test;

import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class FidquestQuestionPrewarmServiceTest {

    @Test
    void prewarmsActiveQuestionnairesUsingTheSharedGameQuery() {
        DocumentoFidquest documento = new DocumentoFidquest();
        documento.setId(7L);
        documento.setNombreOriginal("Tema Arrays");
        documento.setEstadoIndexacion(com.fadd.fidquest.enums.EstadoIndexacionFidquest.INDEXADO);

        Asignatura asignatura = new Asignatura();
        asignatura.setNombre("Programacion");
        documento.setAsignatura(asignatura);

        CuestionarioFidquest activo = new CuestionarioFidquest();
        activo.setId(10L);
        activo.setActivo(true);
        activo.setTitulo("Cuestionario base");
        activo.setDocumento(documento);

        CuestionarioFidquest inactivo = new CuestionarioFidquest();
        inactivo.setId(11L);
        inactivo.setActivo(false);
        inactivo.setTitulo("No prewarm");
        inactivo.setDocumento(documento);

        CuestionarioFidquestRepository repository = repositoryProxy(List.of(activo, inactivo));
        RecordingQuestionGenerationService generator = new RecordingQuestionGenerationService();
        FidquestQuestionPrewarmService service = new FidquestQuestionPrewarmService(
                repository,
                generator,
                new FidquestQuestionQueryBuilder(),
                new FidquestPrewarmProperties(),
                new FidquestOperationalMetricsService(new SimpleMeterRegistry()));

        service.prewarmDocument(7L);

        assertEquals(1, generator.calls);
        assertEquals(List.of("Tema Arrays Programacion Cuestionario base"), generator.queries);
    }

    private CuestionarioFidquestRepository repositoryProxy(List<CuestionarioFidquest> cuestionarios) {
        return (CuestionarioFidquestRepository) Proxy.newProxyInstance(
                FidquestQuestionPrewarmServiceTest.class.getClassLoader(),
                new Class<?>[]{CuestionarioFidquestRepository.class},
                new InvocationHandler() {
                    @Override
                    public Object invoke(Object proxy, Method method, Object[] args) {
                        if ("findByDocumentoIdAndActivoTrueOrderByFechaGeneracionDesc".equals(method.getName())) {
                            return cuestionarios;
                        }
                        return defaultValue(method.getReturnType());
                    }
                });
    }

    private Object defaultValue(Class<?> type) {
        if (type == boolean.class) {
            return false;
        }
        if (type == int.class || type == short.class || type == byte.class || type == long.class) {
            return 0;
        }
        if (type == double.class || type == float.class) {
            return 0.0;
        }
        return null;
    }

    private static final class RecordingQuestionGenerationService extends FidquestQuestionGenerationService {

        private final List<String> queries = new ArrayList<>();
        private int calls;

        private RecordingQuestionGenerationService() {
            super(null, null, new com.fadd.fidquest.ai.config.FidquestAiProperties(),
                    new FidquestQuestionDraftMapper(), new FidquestQuestionResponseParser(), null,
                    new FidquestOperationalMetricsService(new SimpleMeterRegistry()));
        }

        @Override
        public List<com.fadd.fidquest.ai.dto.FidquestQuestionDraft> generateGameQuestions(Long documentId, String query) {
            calls++;
            queries.add(query);
            return List.of();
        }
    }
}