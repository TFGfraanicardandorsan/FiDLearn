package com.fadd.fidquest.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fadd.fidquest.ai.dto.FidquestQuestionBatchDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionOptionDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionOptionView;
import com.fadd.fidquest.ai.dto.FidquestQuestionView;
import com.fadd.fidquest.ai.service.FidquestQuestionDraftMapper;
import com.fadd.fidquest.ai.service.FidquestQuestionGenerationService;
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
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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

    private static final Logger log = LoggerFactory.getLogger(PartidaFidquestService.class);
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();
    private static final int PREGUNTAS_OBJETIVO = 12;
    private static final int PREGUNTAS_POR_BLOQUE = 4;
    private static final int PREGUNTAS_PREVIAS_LIMITADAS = 3;

    private final PartidaFidquestRepository partidaRepository;
    private final CuestionarioFidquestRepository cuestionarioRepository;
    private final PersonaRepository personaRepository;
    private final FidquestQuestionDraftMapper questionDraftMapper;
    private final FidquestQuestionGenerationService questionGenerationService;
    private final FidquestQuestionQueryBuilder questionQueryBuilder;

    public PartidaFidquestService(PartidaFidquestRepository partidaRepository,
                                  CuestionarioFidquestRepository cuestionarioRepository,
                                  PersonaRepository personaRepository,
                                  FidquestQuestionDraftMapper questionDraftMapper,
                                  FidquestQuestionGenerationService questionGenerationService,
                                  FidquestQuestionQueryBuilder questionQueryBuilder) {
        this.partidaRepository = partidaRepository;
        this.cuestionarioRepository = cuestionarioRepository;
        this.personaRepository = personaRepository;
        this.questionDraftMapper = questionDraftMapper;
        this.questionGenerationService = questionGenerationService;
        this.questionQueryBuilder = questionQueryBuilder;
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
        List<PreguntaFidquest> preguntas = generarYGuardarPreguntas(partida, cuestionario);
        partida.setPreguntas(preguntas);
        partida.setPreguntaActual(preguntas.get(0));
        partida.setPreguntaActualNumero(1);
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
                PreguntaFidquest siguientePregunta = buscarPreguntaPorOrden(partida, siguienteNumero);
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
    public PartidaFidquestView fallarPorTiempo(Long partidaId) {
        PartidaFidquest partida = findPartida(partidaId);
        ensurePlaying(partida);
        cerrarPartida(partida, EstadoPartidaFidquest.FALLADA);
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

    private List<PreguntaFidquest> generarYGuardarPreguntas(PartidaFidquest partida, CuestionarioFidquest cuestionario) {
        if (cuestionario.getDocumento() == null) {
            throw new RuntimeException("El cuestionario no tiene un documento asociado para generar preguntas");
        }

        String query = questionQueryBuilder.buildGameQuery(cuestionario);
        List<FidquestQuestionDraft> preguntasGeneradas = generarPreguntasBatch(cuestionario.getDocumento().getId(), query);
        List<PreguntaFidquest> preguntas = mapearPreguntasGeneradas(partida, cuestionario, preguntasGeneradas);
        if (preguntas.isEmpty()) {
            throw new RuntimeException("No se pudieron generar preguntas para la partida");
        }
        return preguntas;
    }

    private List<FidquestQuestionDraft> generarPreguntasBatch(Long documentId, String query) {
        return generarPreguntasPorBloques(documentId, query);
    }

    private List<FidquestQuestionDraft> generarPreguntasPorBloques(Long documentId, String query) {
        List<FidquestQuestionDraft> preguntasGeneradas = new ArrayList<>();
        int totalBloques = PREGUNTAS_OBJETIVO / PREGUNTAS_POR_BLOQUE;
        String contextoPartida = questionGenerationService.resolveGameContext(documentId, query);
        log.info("Generando preguntas de partida por bloques: documentId={}, totalPreguntas={}, preguntasPorBloque={}, totalBloques={}",
                documentId, PREGUNTAS_OBJETIVO, PREGUNTAS_POR_BLOQUE, totalBloques);
        for (int bloque = 0; bloque < totalBloques; bloque++) {
            int ordenInicial = bloque * PREGUNTAS_POR_BLOQUE + 1;
            DificultadFidquest dificultad = calcularDificultadSegunNumeroPregunta(ordenInicial);
            String progresion = construirProgresionBloque(dificultad);
            String preguntasPrevias = construirPreguntasPreviasGeneradas(preguntasGeneradas);

            log.info("Generando bloque de preguntas: documentId={}, bloque={}/{}, dificultad={}, preguntasAcumuladas={}",
                    documentId, bloque + 1, totalBloques, dificultad, preguntasGeneradas.size());

            FidquestQuestionBatchDraft batch = questionGenerationService.generateQuestions(
                    documentId,
                    query,
                    dificultad,
                    PREGUNTAS_POR_BLOQUE,
                    progresion,
                    preguntasPrevias,
                    contextoPartida);
            preguntasGeneradas.addAll(batch.preguntas());

            log.info("Bloque de preguntas completado: documentId={}, bloque={}/{}, preguntasAcumuladas={}",
                    documentId, bloque + 1, totalBloques, preguntasGeneradas.size());
        }
        return preguntasGeneradas;
    }

    private List<PreguntaFidquest> mapearPreguntasGeneradas(PartidaFidquest partida,
                                                            CuestionarioFidquest cuestionario,
                                                            List<FidquestQuestionDraft> preguntasGeneradas) {
        List<PreguntaFidquest> preguntas = new ArrayList<>();
        for (int index = 0; index < preguntasGeneradas.size(); index++) {
            int numeroPregunta = index + 1;
            DificultadFidquest dificultad = calcularDificultadSegunNumeroPregunta(numeroPregunta);
            PreguntaFidquest pregunta = mapearPreguntaGenerada(cuestionario, partida, preguntasGeneradas.get(index),
                    numeroPregunta, dificultad);
            preguntas.add(pregunta);
        }
        partida.setPreguntas(preguntas);
        return preguntas;
    }

    private PreguntaFidquest buscarPreguntaPorOrden(PartidaFidquest partida, int numeroPregunta) {
        int totalPreguntasGeneradas = partida.getPreguntas() != null ? partida.getPreguntas().size() : PREGUNTAS_OBJETIVO;
        if (numeroPregunta < 1 || numeroPregunta > totalPreguntasGeneradas) {
            return null;
        }

        return partida.getPreguntas().stream()
                .filter(pregunta -> Boolean.TRUE.equals(pregunta.getActiva()) && numeroPregunta == pregunta.getOrden())
                .findFirst()
                .orElse(null);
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

    private String construirProgresionBloque(DificultadFidquest dificultad) {
        return switch (dificultad) {
            case FACIL -> "FACIL: recuerdo directo y definiciones claras";
            case MEDIA -> "MEDIA: relacion de conceptos y pequenas inferencias";
            case DIFICIL -> "DIFICIL: analisis, matices y distractores plausibles";
        };
    }

    private String construirPreguntasPreviasGeneradas(List<FidquestQuestionDraft> preguntasGeneradas) {
        List<String> preguntasPrevias = preguntasGeneradas.stream()
                .map(FidquestQuestionDraft::pregunta)
                .filter(StringUtils::hasText)
                .collect(Collectors.toList());

        int inicio = Math.max(preguntasPrevias.size() - PREGUNTAS_PREVIAS_LIMITADAS, 0);
        String preguntasLimitadas = preguntasPrevias.subList(inicio, preguntasPrevias.size()).stream()
                .collect(Collectors.joining("\n"));

        return StringUtils.hasText(preguntasLimitadas) ? preguntasLimitadas : "Ninguna";
    }

    private PreguntaFidquest mapearPreguntaGenerada(CuestionarioFidquest cuestionario,
                                                    PartidaFidquest partida,
                                                    FidquestQuestionDraft preguntaGenerada,
                                                    int numeroPregunta,
                                                    DificultadFidquest dificultad) {
        FidquestQuestionDraft normalizada = questionDraftMapper.normalizeQuestion(preguntaGenerada);

        PreguntaFidquest pregunta = new PreguntaFidquest();
        pregunta.setPartida(partida);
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
        EstadoPartidaFidquest estadoActual = estadoFinal != null ? estadoFinal : partida.getEstado();
        Integer puntosFinales = estadoActual == EstadoPartidaFidquest.FALLADA ? 0 : partida.getPuntosAcumulados();
        partida.setPuntosFinales(puntosFinales);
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
        int totalPreguntas = partida.getPreguntas() != null && !partida.getPreguntas().isEmpty()
            ? partida.getPreguntas().size()
            : PREGUNTAS_OBJETIVO;
        Integer preguntaActualNumero = partida.getPreguntaActualNumero() != null ? partida.getPreguntaActualNumero() : 0;
        Integer preguntasRestantes = Math.max(totalPreguntas - preguntaActualNumero, 0);

        List<TipoComodinFidquest> tiposUsados = partida.getUsosComodin() != null
            ? partida.getUsosComodin().stream()
                .map(UsoComodinFidquest::getTipo)
                .distinct()
                .toList()
            : List.of();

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
                totalPreguntas,
                preguntasRestantes,
                incluirPregunta && partida.getPreguntaActual() != null ? toQuestionView(partida.getPreguntaActual(), false) : null,
                partida.getFechaInicio(),
                partida.getFechaFin(),
                tiposUsados.size(),
                tiposUsados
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