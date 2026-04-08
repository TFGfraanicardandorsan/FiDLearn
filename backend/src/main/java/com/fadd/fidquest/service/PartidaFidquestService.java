package com.fadd.fidquest.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fadd.fidquest.ai.dto.FidquestQuestionDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionOptionDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionOptionView;
import com.fadd.fidquest.ai.dto.FidquestQuestionView;
import com.fadd.fidquest.ai.service.FidquestQuestionGenerationService;
import com.fadd.fidquest.ai.service.FidquestQuestionDraftMapper;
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
import com.fadd.fidquest.enums.DificultadFidquest;
import com.fadd.fidquest.enums.TipoComodinFidquest;
import com.fadd.fidquest.repository.CuestionarioFidquestRepository;
import com.fadd.fidquest.repository.PartidaFidquestRepository;
import com.fadd.models.Persona;
import com.fadd.repository.PersonaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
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
    private static final int PREGUNTAS_OBJETIVO = 12;
    private static final int PREGUNTAS_POR_BLOQUE = 4;

    private final PartidaFidquestRepository partidaRepository;
    private final CuestionarioFidquestRepository cuestionarioRepository;
    private final PersonaRepository personaRepository;
    private final FidquestQuestionDraftMapper questionDraftMapper;
    private final FidquestQuestionGenerationService questionGenerationService;

    public PartidaFidquestService(PartidaFidquestRepository partidaRepository,
                                  CuestionarioFidquestRepository cuestionarioRepository,
                                  PersonaRepository personaRepository,
                                  FidquestQuestionDraftMapper questionDraftMapper,
                                  FidquestQuestionGenerationService questionGenerationService) {
        this.partidaRepository = partidaRepository;
        this.cuestionarioRepository = cuestionarioRepository;
        this.personaRepository = personaRepository;
        this.questionDraftMapper = questionDraftMapper;
        this.questionGenerationService = questionGenerationService;
    }

    @Transactional
    public PartidaFidquestView iniciarPartida(String username, Long cuestionarioId) {
        Persona jugador = personaRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Persona no encontrada con username: " + username));
        return iniciarPartida(jugador.getId(), cuestionarioId);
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

        PreguntaFidquest primeraPregunta = obtenerOCrearPregunta(cuestionario, 1);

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
    public RespuestaPartidaFidquestView responderPregunta(Long partidaId, String opcionEtiqueta, Long tiempoRespuestaMs) {
        PartidaFidquest partida = findPartida(partidaId);
        ensurePlaying(partida);

        PreguntaFidquest preguntaActual = requireCurrentQuestion(partida);
        OpcionPreguntaFidquest opcionSeleccionada = findOption(preguntaActual, opcionEtiqueta);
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

            int siguienteNumero = partida.getPreguntaActualNumero() != null ? partida.getPreguntaActualNumero() + 1 : 2;
            PreguntaFidquest siguientePregunta = siguienteNumero <= PREGUNTAS_OBJETIVO
                    ? obtenerOCrearPregunta(partida.getCuestionario(), siguienteNumero)
                    : null;
            if (siguientePregunta != null) {
                partida.setPreguntaActual(siguientePregunta);
                partida.setPreguntaActualNumero(siguienteNumero);
                partida.setNivelActual(calcularNivelPorPregunta(partida.getPreguntaActualNumero()));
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

    @Transactional(readOnly = true)
    public PartidaFidquestView obtenerEstado(Long partidaId) {
        PartidaFidquest partida = findPartida(partidaId);
        return toView(partida, true);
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

    private PreguntaFidquest obtenerOCrearPregunta(CuestionarioFidquest cuestionario, int numeroPregunta) {
        if (numeroPregunta < 1 || numeroPregunta > PREGUNTAS_OBJETIVO) {
            return null;
        }

        PreguntaFidquest existente = cuestionario.getPreguntas().stream()
                .filter(pregunta -> Boolean.TRUE.equals(pregunta.getActiva()) && numeroPregunta == pregunta.getOrden())
                .findFirst()
                .orElse(null);
        if (existente != null) {
            return existente;
        }

        if (cuestionario.getDocumento() == null) {
            throw new RuntimeException("El cuestionario no tiene un documento asociado para generar preguntas");
        }

        DificultadFidquest dificultad = calcularDificultadSegunNumeroPregunta(numeroPregunta);
        String progresion = construirProgresionDidactica(numeroPregunta, dificultad);
        String query = construirQueryGeneracion(cuestionario, numeroPregunta, dificultad, progresion);

        FidquestQuestionDraft preguntaGenerada = questionGenerationService.generateSingleQuestion(
                cuestionario.getDocumento().getId(),
                query,
                dificultad,
                progresion);

        PreguntaFidquest nuevaPregunta = mapearPreguntaGenerada(cuestionario, preguntaGenerada, numeroPregunta, dificultad);
        cuestionario.getPreguntas().add(nuevaPregunta);
        cuestionarioRepository.save(cuestionario);
        return nuevaPregunta;
    }

    private OpcionPreguntaFidquest findOption(PreguntaFidquest pregunta, String opcionEtiqueta) {
        if (!StringUtils.hasText(opcionEtiqueta)) {
            throw new RuntimeException("La etiqueta de opcion no puede estar vacia");
        }
        return pregunta.getOpciones().stream()
                .filter(opcion -> opcion.getEtiqueta() != null
                        && opcion.getEtiqueta().equalsIgnoreCase(opcionEtiqueta.trim()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("La opcion seleccionada no pertenece a la pregunta actual"));
    }

    private int calcularPuntos(PreguntaFidquest pregunta, Integer multiplicadorActual) {
        int base = switch (pregunta.getDificultad()) {
            case FACIL -> 100;
            case MEDIA -> 200;
            case DIFICIL -> 300;
        };
        return base * Math.max(1, multiplicadorActual != null ? multiplicadorActual : 1);
    }

    private int calcularNivelPorPregunta(Integer preguntaActualNumero) {
        int numeroPregunta = preguntaActualNumero != null ? preguntaActualNumero : 1;
        return ((numeroPregunta - 1) / 4) + 1;
    }

    private DificultadFidquest calcularDificultadSegunNumeroPregunta(int numeroPregunta) {
        if (numeroPregunta <= 4) {
            return DificultadFidquest.FACIL;
        }
        if (numeroPregunta <= 8) {
            return DificultadFidquest.MEDIA;
        }
        return DificultadFidquest.DIFICIL;
    }

    private String construirProgresionDidactica(int numeroPregunta, DificultadFidquest dificultad) {
        int subnivel = ((numeroPregunta - 1) % PREGUNTAS_POR_BLOQUE) + 1;
        String bloque = switch (dificultad) {
            case FACIL -> "BASICO";
            case MEDIA -> "INTERMEDIO";
            case DIFICIL -> "AVANZADO";
        };

        String objetivo = switch (subnivel) {
            case 1 -> "pregunta directa de recuerdo y definicion";
            case 2 -> "pregunta de detalle cercano al concepto";
            case 3 -> "pregunta de relacion entre conceptos";
            default -> "pregunta mas exigente del bloque con distractores plausibles";
        };

        return "Bloque " + bloque + " - pregunta " + subnivel + "/" + PREGUNTAS_POR_BLOQUE + ": " + objetivo;
    }

    private String construirQueryGeneracion(CuestionarioFidquest cuestionario, int numeroPregunta,
                                            DificultadFidquest dificultad, String progresion) {
        List<String> partes = new ArrayList<>();
        if (cuestionario.getDocumento() != null && StringUtils.hasText(cuestionario.getDocumento().getNombreOriginal())) {
            partes.add(cuestionario.getDocumento().getNombreOriginal());
        }
        if (cuestionario.getDocumento() != null && cuestionario.getDocumento().getAsignatura() != null
                && StringUtils.hasText(cuestionario.getDocumento().getAsignatura().getNombre())) {
            partes.add(cuestionario.getDocumento().getAsignatura().getNombre());
        }
        if (StringUtils.hasText(cuestionario.getTitulo())) {
            partes.add(cuestionario.getTitulo());
        }

        partes.add("pregunta " + numeroPregunta);
        partes.add(dificultad.name());
        partes.add(progresion);
        return String.join(" ", partes);
    }

    private PreguntaFidquest mapearPreguntaGenerada(CuestionarioFidquest cuestionario,
                                                    FidquestQuestionDraft preguntaGenerada,
                                                    int numeroPregunta,
                                                    DificultadFidquest dificultad) {
        FidquestQuestionDraft normalizada = questionDraftMapper.normalizeQuestion(preguntaGenerada);

        PreguntaFidquest pregunta = new PreguntaFidquest();
        pregunta.setCuestionario(cuestionario);
        pregunta.setTexto(normalizada.pregunta());
        pregunta.setExplicacion(normalizada.explicacion());
        pregunta.setDificultad(dificultad);
        pregunta.setOrden(numeroPregunta);
        pregunta.setIndiceCorrecto(indiceDesdeEtiqueta(normalizada.correcta()));
        pregunta.setActiva(true);

        List<OpcionPreguntaFidquest> opciones = new ArrayList<>();
        for (int index = 0; index < normalizada.opciones().size(); index++) {
            FidquestQuestionOptionDraft optionDraft = normalizada.opciones().get(index);
            OpcionPreguntaFidquest opcion = new OpcionPreguntaFidquest();
            opcion.setPregunta(pregunta);
            opcion.setIndice(index + 1);
            opcion.setEtiqueta(optionDraft.etiqueta());
            opcion.setTexto(optionDraft.texto());
            opciones.add(opcion);
        }
        pregunta.setOpciones(opciones);
        return pregunta;
    }

    private int indiceDesdeEtiqueta(String etiqueta) {
        if (!StringUtils.hasText(etiqueta)) {
            throw new RuntimeException("La respuesta correcta generada no puede estar vacia");
        }
        return switch (etiqueta.trim().toUpperCase()) {
            case "A" -> 1;
            case "B" -> 2;
            case "C" -> 3;
            case "D" -> 4;
            default -> throw new RuntimeException("La respuesta correcta generada debe ser A, B, C o D");
        };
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
        Long totalPreguntas = (long) PREGUNTAS_OBJETIVO;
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