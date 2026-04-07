package com.fadd.fidquest.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fadd.fidquest.ai.dto.FidquestQuestionOptionView;
import com.fadd.fidquest.ai.dto.FidquestQuestionView;
import com.fadd.fidquest.dto.ComodinPartidaFidquestView;
import com.fadd.fidquest.dto.PartidaFidquestView;
import com.fadd.fidquest.dto.RespuestaPartidaFidquestView;
import com.fadd.fidquest.entity.CuestionarioFidquest;
import com.fadd.fidquest.entity.OpcionPreguntaFidquest;
import com.fadd.fidquest.entity.PartidaFidquest;
import com.fadd.fidquest.entity.PreguntaFidquest;
import com.fadd.fidquest.entity.RespuestaPartidaFidquest;
import com.fadd.fidquest.entity.UsoComodinFidquest;
import com.fadd.fidquest.enums.EstadoPartidaFidquest;
import com.fadd.fidquest.enums.TipoComodinFidquest;
import com.fadd.fidquest.repository.CuestionarioFidquestRepository;
import com.fadd.fidquest.repository.PartidaFidquestRepository;
import com.fadd.models.Persona;
import com.fadd.repository.PersonaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class PartidaFidquestService {

    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    private final PartidaFidquestRepository partidaRepository;
    private final CuestionarioFidquestRepository cuestionarioRepository;
    private final PersonaRepository personaRepository;

    public PartidaFidquestService(PartidaFidquestRepository partidaRepository,
                                  CuestionarioFidquestRepository cuestionarioRepository,
                                  PersonaRepository personaRepository) {
        this.partidaRepository = partidaRepository;
        this.cuestionarioRepository = cuestionarioRepository;
        this.personaRepository = personaRepository;
    }

    @Transactional
    public PartidaFidquestView iniciarPartida(Long jugadorId, Long cuestionarioId) {
        Persona jugador = personaRepository.findById(jugadorId != null ? jugadorId : 0L)
                .orElseThrow(() -> new RuntimeException("Persona no encontrada con id: " + jugadorId));
        CuestionarioFidquest cuestionario = cuestionarioRepository.findById(cuestionarioId != null ? cuestionarioId : 0L)
                .orElseThrow(() -> new RuntimeException("Cuestionario no encontrado con id: " + cuestionarioId));
        if (Boolean.FALSE.equals(cuestionario.getActivo())) {
            throw new RuntimeException("El cuestionario no esta activo");
        }

        PreguntaFidquest primeraPregunta = cuestionario.getPreguntas().stream()
            .filter(pregunta -> Boolean.TRUE.equals(pregunta.getActiva()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("El cuestionario no tiene preguntas activas"));

        PartidaFidquest partida = new PartidaFidquest();
        partida.setJugador(jugador);
        partida.setCuestionario(cuestionario);
        partida.setDocumento(cuestionario.getDocumento());
        partida.setAsignatura(cuestionario.getDocumento() != null ? cuestionario.getDocumento().getAsignatura() : null);
        partida.setEstado(EstadoPartidaFidquest.JUGANDO);
        partida.setNivelActual(1);
        partida.setPreguntaActualNumero(1);
        partida.setPuntosAcumulados(0);
        partida.setPuntosFinales(0);
        partida.setMultiplicadorActual(1);
        partida.setPreguntaActual(primeraPregunta);
        partida.setFechaInicio(LocalDateTime.now());

        return toView(partidaRepository.save(partida), true);
    }

    @Transactional
    public RespuestaPartidaFidquestView responderPregunta(Long partidaId, Long opcionId, Long tiempoRespuestaMs) {
        PartidaFidquest partida = findPartida(partidaId);
        ensurePlaying(partida);

        PreguntaFidquest preguntaActual = requireCurrentQuestion(partida);
        OpcionPreguntaFidquest opcionSeleccionada = findOption(preguntaActual, opcionId);
        boolean correcta = Objects.equals(opcionSeleccionada.getIndice(), preguntaActual.getIndiceCorrecto());
        int puntosOtorgados = correcta ? calcularPuntos(preguntaActual, partida.getMultiplicadorActual()) : 0;

        RespuestaPartidaFidquest respuesta = new RespuestaPartidaFidquest();
        respuesta.setPartida(partida);
        respuesta.setPregunta(preguntaActual);
        respuesta.setOpcionSeleccionada(opcionSeleccionada);
        respuesta.setCorrecta(correcta);
        respuesta.setPuntosOtorgados(puntosOtorgados);
        respuesta.setTiempoRespuestaMs(tiempoRespuestaMs);

        partida.getRespuestas().add(respuesta);

        FidquestQuestionView siguientePreguntaView = null;
        if (correcta) {
            partida.setPuntosAcumulados(partida.getPuntosAcumulados() + puntosOtorgados);
            partida.setMultiplicadorActual(Math.min(partida.getMultiplicadorActual() + 1, 5));

            PreguntaFidquest siguientePregunta = findNextQuestion(partida, preguntaActual);
            if (siguientePregunta != null) {
                partida.setPreguntaActual(siguientePregunta);
                partida.setPreguntaActualNumero(partida.getPreguntaActualNumero() + 1);
                partida.setNivelActual(partida.getNivelActual() + 1);
                siguientePreguntaView = toQuestionView(siguientePregunta, false);
            } else {
                cerrarPartida(partida, EstadoPartidaFidquest.COMPLETADA);
            }
        } else {
            cerrarPartida(partida, EstadoPartidaFidquest.FALLADA);
        }

        partidaRepository.save(partida);
        return new RespuestaPartidaFidquestView(toView(partida, true), correcta, puntosOtorgados, tiempoRespuestaMs,
                preguntaActual.getExplicacion(), siguientePreguntaView);
    }

    @Transactional
    public ComodinPartidaFidquestView aplicarComodin(Long partidaId, TipoComodinFidquest tipoComodin) {
        PartidaFidquest partida = findPartida(partidaId);
        ensurePlaying(partida);

        if (partida.getUsosComodin().stream().anyMatch(uso -> uso.getTipo() == tipoComodin)) {
            throw new RuntimeException("El comodin ya fue utilizado en esta partida");
        }

        PreguntaFidquest preguntaActual = requireCurrentQuestion(partida);
        Map<String, Object> efecto = switch (tipoComodin) {
            case CINCUENTA_POR_CIENTO -> aplicarCincuentaPorCiento(partida, preguntaActual);
            case REVELAR_CORRECTA -> aplicarRevelarCorrecta(preguntaActual);
            case PORCENTAJES -> aplicarPorcentajes(partida, preguntaActual);
        };

        UsoComodinFidquest uso = new UsoComodinFidquest();
        uso.setPartida(partida);
        uso.setPregunta(preguntaActual);
        uso.setTipo(tipoComodin);
        uso.setEfectoJson(serializarEfecto(efecto));
        partida.getUsosComodin().add(uso);

        partidaRepository.save(partida);
        return new ComodinPartidaFidquestView(toView(partida, false), tipoComodin, efecto);
    }

    @Transactional
    public PartidaFidquestView plantarse(Long partidaId) {
        PartidaFidquest partida = findPartida(partidaId);
        ensurePlaying(partida);
        cerrarPartida(partida, EstadoPartidaFidquest.PLANTADA);
        return toView(partidaRepository.save(partida), true);
    }

    @Transactional
    public PartidaFidquestView finalizarYCerrar(Long partidaId) {
        PartidaFidquest partida = findPartida(partidaId);
        if (partida.getEstado() == EstadoPartidaFidquest.CREADA || partida.getEstado() == EstadoPartidaFidquest.JUGANDO) {
            partida.setEstado(EstadoPartidaFidquest.COMPLETADA);
        }
        cerrarPartida(partida, partida.getEstado());
        return toView(partidaRepository.save(partida), true);
    }

    private PartidaFidquest findPartida(Long partidaId) {
        return partidaRepository.findById(partidaId != null ? partidaId : 0L)
                .orElseThrow(() -> new RuntimeException("Partida no encontrada con id: " + partidaId));
    }

    private void ensurePlaying(PartidaFidquest partida) {
        if (partida.getEstado() != EstadoPartidaFidquest.JUGANDO) {
            throw new RuntimeException("La partida no esta en curso");
        }
    }

    private PreguntaFidquest requireCurrentQuestion(PartidaFidquest partida) {
        if (partida.getPreguntaActual() == null) {
            throw new RuntimeException("La partida no tiene una pregunta activa");
        }
        return partida.getPreguntaActual();
    }

    private OpcionPreguntaFidquest findOption(PreguntaFidquest pregunta, Long opcionId) {
        return pregunta.getOpciones().stream()
                .filter(opcion -> opcion.getId().equals(opcionId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("La opcion seleccionada no pertenece a la pregunta actual"));
    }

    private PreguntaFidquest findNextQuestion(PartidaFidquest partida, PreguntaFidquest preguntaActual) {
        List<PreguntaFidquest> preguntasActivas = partida.getCuestionario().getPreguntas().stream()
            .filter(pregunta -> Boolean.TRUE.equals(pregunta.getActiva()))
                .sorted(Comparator.comparingInt(PreguntaFidquest::getOrden))
                .collect(Collectors.toList());

        for (int i = 0; i < preguntasActivas.size(); i++) {
            if (Objects.equals(preguntasActivas.get(i).getId(), preguntaActual.getId())) {
                return i + 1 < preguntasActivas.size() ? preguntasActivas.get(i + 1) : null;
            }
        }
        return null;
    }

    private int calcularPuntos(PreguntaFidquest pregunta, Integer multiplicadorActual) {
        int base = switch (pregunta.getDificultad()) {
            case FACIL -> 100;
            case MEDIA -> 200;
            case DIFICIL -> 300;
        };
        return base * Math.max(1, multiplicadorActual != null ? multiplicadorActual : 1);
    }

    private void cerrarPartida(PartidaFidquest partida, EstadoPartidaFidquest estadoFinal) {
        if (partida.getEstado() == EstadoPartidaFidquest.JUGANDO || partida.getEstado() == EstadoPartidaFidquest.CREADA) {
            partida.setEstado(estadoFinal);
        }
        partida.setPuntosFinales(partida.getPuntosAcumulados());
        partida.setFechaFin(LocalDateTime.now());
        partida.setPreguntaActual(null);
        partida.setPreguntaActualNumero(partida.getPreguntaActualNumero() != null ? partida.getPreguntaActualNumero() : 0);
    }

    private Map<String, Object> aplicarCincuentaPorCiento(PartidaFidquest partida, PreguntaFidquest preguntaActual) {
        List<OpcionPreguntaFidquest> opciones = preguntaActual.getOpciones().stream()
                .sorted(Comparator.comparingInt(OpcionPreguntaFidquest::getIndice))
                .collect(Collectors.toList());
        List<OpcionPreguntaFidquest> incorrectas = opciones.stream()
                .filter(opcion -> !Objects.equals(opcion.getIndice(), preguntaActual.getIndiceCorrecto()))
                .collect(Collectors.toList());
        if (incorrectas.isEmpty()) {
            return Map.of("mensaje", "No hay opciones incorrectas para eliminar");
        }

        int selectedIndex = Math.floorMod(Objects.hash(partida.getId(), preguntaActual.getId(), TipoComodinFidquest.CINCUENTA_POR_CIENTO.name()), incorrectas.size());
        OpcionPreguntaFidquest wrongOption = incorrectas.get(selectedIndex);
        List<FidquestQuestionOptionView> visibles = opciones.stream()
                .filter(opcion -> Objects.equals(opcion.getIndice(), preguntaActual.getIndiceCorrecto())
                        || Objects.equals(opcion.getId(), wrongOption.getId()))
                .sorted(Comparator.comparingInt(opcion -> opcion.getIndice()))
                .map(opcion -> new FidquestQuestionOptionView(opcion.getEtiqueta(), opcion.getTexto()))
                .collect(Collectors.toList());

        Map<String, Object> efecto = new LinkedHashMap<>();
        efecto.put("opcionesVisibles", visibles);
        efecto.put("opcionesEliminadas", opciones.stream()
                .filter(opcion -> !Objects.equals(opcion.getIndice(), preguntaActual.getIndiceCorrecto())
                        && !Objects.equals(opcion.getId(), wrongOption.getId()))
                .map(OpcionPreguntaFidquest::getEtiqueta)
                .collect(Collectors.toList()));
        return efecto;
    }

    private Map<String, Object> aplicarRevelarCorrecta(PreguntaFidquest preguntaActual) {
        OpcionPreguntaFidquest correcta = preguntaActual.getOpciones().stream()
                .filter(opcion -> Objects.equals(opcion.getIndice(), preguntaActual.getIndiceCorrecto()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("La pregunta no tiene una opcion correcta configurada"));

        Map<String, Object> efecto = new LinkedHashMap<>();
        efecto.put("etiquetaCorrecta", correcta.getEtiqueta());
        efecto.put("textoCorrecto", correcta.getTexto());
        return efecto;
    }

    private Map<String, Object> aplicarPorcentajes(PartidaFidquest partida, PreguntaFidquest preguntaActual) {
        List<OpcionPreguntaFidquest> opciones = preguntaActual.getOpciones().stream()
                .sorted(Comparator.comparingInt(OpcionPreguntaFidquest::getIndice))
                .collect(Collectors.toList());
        OpcionPreguntaFidquest correcta = opciones.stream()
                .filter(opcion -> Objects.equals(opcion.getIndice(), preguntaActual.getIndiceCorrecto()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("La pregunta no tiene una opcion correcta configurada"));

        Map<String, Integer> porcentajes = new LinkedHashMap<>();
        porcentajes.put(correcta.getEtiqueta(), 60);

        List<OpcionPreguntaFidquest> incorrectas = opciones.stream()
                .filter(opcion -> !Objects.equals(opcion.getIndice(), preguntaActual.getIndiceCorrecto()))
                .collect(Collectors.toList());
        int restante = 40;
        for (int i = 0; i < incorrectas.size(); i++) {
            int asignado = i == incorrectas.size() - 1 ? restante : restante / (incorrectas.size() - i);
            porcentajes.put(incorrectas.get(i).getEtiqueta(), asignado);
            restante -= asignado;
        }

        Map<String, Object> efecto = new LinkedHashMap<>();
        efecto.put("porcentajes", porcentajes);
        efecto.put("partidaId", partida.getId());
        return efecto;
    }

    private String serializarEfecto(Map<String, Object> efecto) {
        try {
            return OBJECT_MAPPER.writeValueAsString(efecto);
        } catch (JsonProcessingException exception) {
            return String.valueOf(efecto);
        }
    }

    private PartidaFidquestView toView(PartidaFidquest partida, boolean incluirPregunta) {
        Long totalPreguntas = partida.getCuestionario() != null && partida.getCuestionario().getPreguntas() != null
            ? (long) partida.getCuestionario().getPreguntas().stream().filter(pregunta -> Boolean.TRUE.equals(pregunta.getActiva())).count()
                : 0L;
        Integer preguntaActualNumero = partida.getPreguntaActualNumero() != null ? partida.getPreguntaActualNumero() : 0;
        Integer preguntasRestantes = Math.max(totalPreguntas.intValue() - preguntaActualNumero, 0);

        return new PartidaFidquestView(
                partida.getId(),
                partida.getCuestionario() != null ? partida.getCuestionario().getId() : null,
                partida.getDocumento() != null ? partida.getDocumento().getId() : null,
                partida.getAsignatura() != null ? partida.getAsignatura().getId() : null,
                partida.getEstado(),
                partida.getNivelActual(),
                preguntaActualNumero,
                partida.getPuntosAcumulados(),
                partida.getPuntosFinales(),
                partida.getMultiplicadorActual(),
                totalPreguntas.intValue(),
                preguntasRestantes,
                incluirPregunta && partida.getPreguntaActual() != null ? toQuestionView(partida.getPreguntaActual(), false) : null,
                partida.getFechaInicio(),
                partida.getFechaFin(),
                partida.getUsosComodin() != null ? partida.getUsosComodin().size() : 0
        );
    }

    private FidquestQuestionView toQuestionView(PreguntaFidquest pregunta, boolean incluirExplicacion) {
        return new FidquestQuestionView(
                pregunta.getTexto(),
                pregunta.getOpciones().stream()
                        .sorted(Comparator.comparingInt(OpcionPreguntaFidquest::getIndice))
                        .map(opcion -> new FidquestQuestionOptionView(opcion.getEtiqueta(), opcion.getTexto()))
                        .collect(Collectors.toList()),
                incluirExplicacion ? pregunta.getExplicacion() : null
        );
    }
}