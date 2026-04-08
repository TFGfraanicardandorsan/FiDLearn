package com.fadd.fidquest.service;

import com.fadd.fidquest.ai.config.FidquestAiProperties;
import com.fadd.fidquest.ai.dto.FidquestQuestionDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionOptionDraft;
import com.fadd.fidquest.ai.service.FidquestQuestionDraftMapper;
import com.fadd.fidquest.ai.service.FidquestQuestionGenerationService;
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
        assertEquals(DificultadFidquest.FACIL, context.generator.difficulties.get(0));
        assertTrue(context.generator.progressionHints.get(0).contains("BASICO"));
        assertTrue(context.generator.progressionHints.get(0).contains("1/4"));

        RespuestaPartidaFidquestView respuesta = context.service.responderPregunta(99L, "A", 420L);
        assertTrue(respuesta.correcta());
        assertEquals(100, respuesta.puntosOtorgados());
        assertNotNull(respuesta.siguientePregunta());
        assertEquals("Pregunta dinámica 2", respuesta.siguientePregunta().pregunta());
        assertEquals(EstadoPartidaFidquest.JUGANDO, respuesta.partida().estado());
        assertEquals(100, respuesta.partida().puntosAcumulados());
        assertEquals(1, respuesta.partida().nivelActual());
        assertEquals(2, respuesta.partida().preguntaActualNumero());
        assertEquals(DificultadFidquest.FACIL, context.generator.difficulties.get(1));
        assertTrue(context.generator.progressionHints.get(1).contains("2/4"));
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
                generator);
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

        private final List<String> progressionHints = new ArrayList<>();
        private final List<String> queries = new ArrayList<>();
        private final List<DificultadFidquest> difficulties = new ArrayList<>();
        private int callCount;

        private RecordingQuestionGenerationService() {
            super(null, null, new FidquestAiProperties(), new FidquestQuestionDraftMapper(), null);
        }

        @Override
        public FidquestQuestionDraft generateSingleQuestion(Long documentId, String query, DificultadFidquest dificultad,
                                                            String progressionHint) {
            queries.add(query);
            difficulties.add(dificultad);
            progressionHints.add(progressionHint);
            callCount++;
            if (callCount == 1) {
                return draft("Pregunta dinámica 1", "A", "Explicación 1");
            }
            return draft("Pregunta dinámica 2", "A", "Explicación 2");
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