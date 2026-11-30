package com.fadd.fidquest.service;

import com.fadd.fidquest.ai.config.FidquestAiProperties;
import com.fadd.fidquest.ai.dto.FidquestQuestionBatchDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionOptionDraft;
import com.fadd.fidquest.ai.service.FidquestQuestionDraftMapper;
import com.fadd.fidquest.ai.service.FidquestQuestionGenerationService;
import com.fadd.fidquest.ai.service.FidquestQuestionResponseParser;
import com.fadd.fidquest.dto.PartidaFidquestView;
import com.fadd.fidquest.dto.RespuestaPartidaFidquestView;
import com.fadd.fidquest.entity.CuestionarioFidquest;
import com.fadd.fidquest.entity.DocumentoFidquest;
import com.fadd.fidquest.entity.PartidaFidquest;
import com.fadd.fidquest.enums.DificultadFidquest;
import com.fadd.fidquest.enums.EstadoIndexacionFidquest;
import com.fadd.fidquest.enums.EstadoPartidaFidquest;
import com.fadd.fidquest.repository.CuestionarioFidquestRepository;
import com.fadd.fidquest.repository.PartidaFidquestRepository;
import com.fadd.models.Asignatura;
import com.fadd.models.Persona;
import com.fadd.repository.PersonaRepository;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PartidaFidquestServiceTest {

    @Test
    void iniciaYRespondeConPreguntasDinamicasPorBloque() {
        TestContext context = buildContext();

        PartidaFidquestView partida = context.service.iniciarPartida("ana", 10L);
        assertEquals(EstadoPartidaFidquest.JUGANDO, partida.estado());
        assertEquals("Pregunta dinámica 1", partida.preguntaActual().pregunta());
        assertEquals(12, partida.totalPreguntas());
        assertEquals(11, partida.preguntasRestantes());
        assertEquals(0, context.generator.gameBatchCalls);
        assertEquals(3, context.generator.fallbackBatchCalls);
        assertEquals("Tema Arrays Programacion Cuestionario base", context.generator.queries.get(0));
        assertEquals(3, context.generator.queries.size());

        RespuestaPartidaFidquestView respuesta = context.service.responderPregunta(99L, "A", 420L);
        assertTrue(respuesta.correcta());
        assertEquals(100, respuesta.puntosOtorgados());
        assertNotNull(respuesta.siguientePregunta());
        assertEquals("Pregunta dinámica 2", respuesta.siguientePregunta().pregunta());
        assertEquals(EstadoPartidaFidquest.JUGANDO, respuesta.partida().estado());
        assertEquals(100, respuesta.partida().puntosAcumulados());
        assertEquals(1, respuesta.partida().nivelActual());
        assertEquals(2, respuesta.partida().preguntaActualNumero());
        assertEquals(0, context.generator.gameBatchCalls);

        RespuestaPartidaFidquestView ultimaRespuesta = respuesta;
        for (int index = 0; index < 5; index++) {
            ultimaRespuesta = context.service.responderPregunta(99L, "A", 420L);
        }

        assertEquals(0, context.generator.gameBatchCalls);
        assertEquals("Pregunta dinámica 7", ultimaRespuesta.siguientePregunta() != null
                ? ultimaRespuesta.siguientePregunta().pregunta()
                : ultimaRespuesta.partida().preguntaActual() != null
                        ? ultimaRespuesta.partida().preguntaActual().pregunta()
                        : null);
    }

    private TestContext buildContext() {
        Persona alumno = new Persona();
        alumno.setId(1L);
        alumno.setNombre("Ana");
        alumno.setApellido("Perez");
        alumno.setUsername("ana");

        Asignatura asignatura = new Asignatura();
        asignatura.setId(3L);
        asignatura.setNombre("Programacion");

        DocumentoFidquest documento = new DocumentoFidquest();
        documento.setId(7L);
        documento.setNombreOriginal("Tema Arrays");
        documento.setAsignatura(asignatura);
        documento.setEstadoIndexacion(EstadoIndexacionFidquest.INDEXADO);

        CuestionarioFidquest cuestionario = new CuestionarioFidquest();
        cuestionario.setId(10L);
        cuestionario.setActivo(true);
        cuestionario.setTitulo("Cuestionario base");
        cuestionario.setDocumento(documento);
        cuestionario.setPreguntas(new ArrayList<>());

        AtomicReference<PartidaFidquest> savedPartida = new AtomicReference<>();
        AtomicReference<CuestionarioFidquest> savedCuestionario = new AtomicReference<>(cuestionario);

        PersonaRepository personaRepository = repositoryProxy(PersonaRepository.class, method -> {
            if ("findById".equals(method.getName())) {
                return Optional.of(alumno);
            }
            if ("findByUsername".equals(method.getName())) {
                return Optional.of(alumno);
            }
            return defaultValue(method.getReturnType());
        });

        CuestionarioFidquestRepository cuestionarioRepository = repositoryProxy(CuestionarioFidquestRepository.class, method -> {
            if ("findById".equals(method.getName())) {
                return Optional.of(savedCuestionario.get());
            }
            if ("save".equals(method.getName())) {
                CuestionarioFidquest guardado = (CuestionarioFidquest) currentArgument(method);
                savedCuestionario.set(guardado);
                return guardado;
            }
            return defaultValue(method.getReturnType());
        });

        PartidaFidquestRepository partidaRepository = repositoryProxy(PartidaFidquestRepository.class, method -> {
            if ("findById".equals(method.getName())) {
                return Optional.ofNullable(savedPartida.get());
            }
            if ("save".equals(method.getName())) {
                PartidaFidquest partida = (PartidaFidquest) currentArgument(method);
                if (partida.getId() == null) {
                    partida.setId(99L);
                }
                savedPartida.set(partida);
                return partida;
            }
            return defaultValue(method.getReturnType());
        });

        RecordingQuestionGenerationService generator = new RecordingQuestionGenerationService();

        PartidaFidquestService service = new PartidaFidquestService(
                partidaRepository,
                cuestionarioRepository,
                personaRepository,
            new FidquestQuestionDraftMapper(),
            generator,
            new FidquestQuestionQueryBuilder());
        return new TestContext(service, savedPartida, savedCuestionario, generator);
    }

    private <T> T repositoryProxy(Class<T> repositoryType, java.util.function.Function<Method, Object> handler) {
        return repositoryType.cast(Proxy.newProxyInstance(
                PartidaFidquestServiceTest.class.getClassLoader(),
                new Class<?>[]{repositoryType},
                (proxy, method, args) -> {
                    method.setAccessible(true);
                    currentArgs.set(args);
                    return handler.apply(method);
                }));
    }

    private static final ThreadLocal<Object[]> currentArgs = new ThreadLocal<>();

    private Object currentArgument(Method method) {
        Object[] args = currentArgs.get();
        if (args == null || args.length == 0) {
            return null;
        }
        return args[0];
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
        private int gameBatchCalls;
        private int fallbackBatchCalls;
        private int nextQuestionNumber = 1;

        private RecordingQuestionGenerationService() {
            super(null, null, new FidquestAiProperties(), new FidquestQuestionDraftMapper(),
                    new FidquestQuestionResponseParser(), null,
                    new FidquestOperationalMetricsService(new SimpleMeterRegistry()));
        }

        @Override
        public List<FidquestQuestionDraft> generateGameQuestions(Long documentId, String query) {
            queries.add(query);
            gameBatchCalls++;
            return drafts(12);
        }

        /** El contexto real sale del índice vectorial; en el test basta con un texto fijo. */
        @Override
        public String resolveGameContext(Long documentId, String query) {
            return "Contexto de prueba";
        }

        @Override
        public FidquestQuestionBatchDraft generateQuestions(Long documentId, String query, DificultadFidquest dificultad,
                int count, String progressionHint, String previousQuestionsHint, String precomputedContext) {
            fallbackBatchCalls++;
            queries.add(query);
            return new FidquestQuestionBatchDraft(drafts(count));
        }

        private List<FidquestQuestionDraft> drafts(int count) {
            List<FidquestQuestionDraft> preguntas = new ArrayList<>();
            for (int index = 0; index < count; index++) {
                int numero = nextQuestionNumber++;
                preguntas.add(draft("Pregunta dinámica " + numero, "A", "Explicación " + numero));
            }
            return preguntas;
        }

        private FidquestQuestionDraft draft(String pregunta, String correcta, String explicacion) {
            return new FidquestQuestionDraft(
                    pregunta,
                    List.of(
                            new FidquestQuestionOptionDraft("A", "Opcion A"),
                            new FidquestQuestionOptionDraft("B", "Opcion B"),
                            new FidquestQuestionOptionDraft("C", "Opcion C"),
                            new FidquestQuestionOptionDraft("D", "Opcion D")
                    ),
                    correcta,
                    explicacion);
        }
    }

    private record TestContext(PartidaFidquestService service,
                               AtomicReference<PartidaFidquest> savedPartida,
                               AtomicReference<CuestionarioFidquest> savedCuestionario,
                               RecordingQuestionGenerationService generator) {
    }
}