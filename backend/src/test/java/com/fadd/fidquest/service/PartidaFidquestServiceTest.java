package com.fadd.fidquest.service;

import com.fadd.fidquest.dto.PartidaFidquestView;
import com.fadd.fidquest.dto.RespuestaPartidaFidquestView;
import com.fadd.fidquest.entity.CuestionarioFidquest;
import com.fadd.fidquest.entity.OpcionPreguntaFidquest;
import com.fadd.fidquest.entity.PartidaFidquest;
import com.fadd.fidquest.entity.PreguntaFidquest;
import com.fadd.fidquest.enums.DificultadFidquest;
import com.fadd.fidquest.enums.EstadoPartidaFidquest;
import com.fadd.fidquest.repository.CuestionarioFidquestRepository;
import com.fadd.fidquest.repository.PartidaFidquestRepository;
import com.fadd.models.Asignatura;
import com.fadd.models.Persona;
import com.fadd.repository.PersonaRepository;
import org.junit.jupiter.api.Test;

import java.lang.reflect.InvocationHandler;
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
    void iniciarYResponderCorrectamenteAvanzaALaSiguientePregunta() {
        TestContext context = buildContext();

        PartidaFidquestView partida = context.service.iniciarPartida(1L, 10L);
        assertEquals(EstadoPartidaFidquest.JUGANDO, partida.estado());
        assertEquals("Pregunta 1", partida.preguntaActual().pregunta());
        assertEquals(2, partida.totalPreguntas());
        assertEquals(1, partida.preguntasRestantes());

        RespuestaPartidaFidquestView respuesta = context.service.responderPregunta(99L, 12L, 420L);
        assertTrue(respuesta.correcta());
        assertEquals(200, respuesta.puntosOtorgados());
        assertNotNull(respuesta.siguientePregunta());
        assertEquals("Pregunta 2", respuesta.siguientePregunta().pregunta());
        assertEquals(EstadoPartidaFidquest.JUGANDO, respuesta.partida().estado());
        assertEquals(200, respuesta.partida().puntosAcumulados());
        assertEquals(2, respuesta.partida().nivelActual());
        assertEquals(2, respuesta.partida().preguntaActualNumero());
    }

    private TestContext buildContext() {
        Persona alumno = new Persona();
        alumno.setId(1L);
        alumno.setNombre("Ana");
        alumno.setApellido("Perez");

        Asignatura asignatura = new Asignatura();
        asignatura.setId(3L);
        asignatura.setNombre("FiDQuest");

        PreguntaFidquest pregunta1 = createPregunta(100L, 1, "Pregunta 1", DificultadFidquest.MEDIA, 2L);
        PreguntaFidquest pregunta2 = createPregunta(200L, 2, "Pregunta 2", DificultadFidquest.FACIL, 1L);

        CuestionarioFidquest cuestionario = new CuestionarioFidquest();
        cuestionario.setId(10L);
        cuestionario.setActivo(true);
        cuestionario.setTitulo("Cuestionario base");
        cuestionario.setDocumento(null);
        cuestionario.setPreguntas(new ArrayList<>(List.of(pregunta1, pregunta2)));

        AtomicReference<PartidaFidquest> savedPartida = new AtomicReference<>();

        PersonaRepository personaRepository = repositoryProxy(PersonaRepository.class, method -> {
            if ("findById".equals(method.getName())) {
                return Optional.of(alumno);
            }
            return defaultValue(method.getReturnType());
        });

        CuestionarioFidquestRepository cuestionarioRepository = repositoryProxy(CuestionarioFidquestRepository.class, method -> {
            if ("findById".equals(method.getName())) {
                return Optional.of(cuestionario);
            }
            return defaultValue(method.getReturnType());
        });

        PartidaFidquestRepository partidaRepositoryProxy = (PartidaFidquestRepository) Proxy.newProxyInstance(
                PartidaFidquestServiceTest.class.getClassLoader(),
                new Class<?>[]{PartidaFidquestRepository.class},
                new InvocationHandler() {
                    @Override
                    public Object invoke(Object proxy, Method method, Object[] args) {
                        if ("findById".equals(method.getName())) {
                            return Optional.ofNullable(savedPartida.get());
                        }
                        if ("save".equals(method.getName())) {
                            PartidaFidquest partida = (PartidaFidquest) args[0];
                            if (partida.getId() == null) {
                                partida.setId(99L);
                            }
                            savedPartida.set(partida);
                            return partida;
                        }
                        return defaultValue(method.getReturnType());
                    }
                });

        PartidaFidquestService service = new PartidaFidquestService(partidaRepositoryProxy, cuestionarioRepository, personaRepository);
        return new TestContext(service, savedPartida, cuestionario, pregunta1, pregunta2);
    }

    private PreguntaFidquest createPregunta(Long id, Integer orden, String texto, DificultadFidquest dificultad, Long indiceCorrecto) {
        PreguntaFidquest pregunta = new PreguntaFidquest();
        pregunta.setId(id);
        pregunta.setOrden(orden);
        pregunta.setTexto(texto);
        pregunta.setDificultad(dificultad);
        pregunta.setExplicacion("Explicacion de " + texto);
        pregunta.setIndiceCorrecto(indiceCorrecto.intValue());
        pregunta.setActiva(true);

        List<OpcionPreguntaFidquest> opciones = new ArrayList<>();
        opciones.add(createOpcion(11L, 1, "A", "Opcion A"));
        opciones.add(createOpcion(12L, 2, "B", "Opcion B"));
        opciones.add(createOpcion(13L, 3, "C", "Opcion C"));
        opciones.add(createOpcion(14L, 4, "D", "Opcion D"));
        pregunta.setOpciones(opciones);
        return pregunta;
    }

    private OpcionPreguntaFidquest createOpcion(Long id, Integer indice, String etiqueta, String texto) {
        OpcionPreguntaFidquest opcion = new OpcionPreguntaFidquest();
        opcion.setId(id);
        opcion.setIndice(indice);
        opcion.setEtiqueta(etiqueta);
        opcion.setTexto(texto);
        return opcion;
    }

    private <T> T repositoryProxy(Class<T> repositoryType, java.util.function.Function<Method, Object> handler) {
        return repositoryType.cast(Proxy.newProxyInstance(
                PartidaFidquestServiceTest.class.getClassLoader(),
                new Class<?>[]{repositoryType},
                (proxy, method, args) -> handler.apply(method)));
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

    private record TestContext(PartidaFidquestService service,
                               AtomicReference<PartidaFidquest> savedPartida,
                               CuestionarioFidquest cuestionario,
                               PreguntaFidquest pregunta1,
                               PreguntaFidquest pregunta2) {
    }
}