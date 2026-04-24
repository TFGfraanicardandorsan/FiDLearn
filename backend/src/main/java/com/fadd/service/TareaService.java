package com.fadd.service;

import com.fadd.models.Asignatura;
import com.fadd.models.Persona;
import com.fadd.models.Tarea;
import com.fadd.dto.TareaDTO;
import com.fadd.repository.AsignaturaRepository;
import com.fadd.repository.PersonaRepository;
import com.fadd.repository.TareaRepository;
import com.fadd.security.InputSanitizer;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import com.fadd.models.EvaluationConfig;
import com.fadd.models.EvaluationBankConfig;
import com.fadd.models.QuestionBank;
import com.fadd.dto.EvaluationConfigDTO;
import com.fadd.dto.EvaluationBankConfigDTO;
import com.fadd.repository.QuestionBankRepository;

@Service
public class TareaService {

    private final TareaRepository tareaRepository;
    private final AsignaturaRepository asignaturaRepository;
    private final PersonaRepository personaRepository;
    private final QuestionBankRepository questionBankRepository;

    public TareaService(TareaRepository tareaRepository,
                        AsignaturaRepository asignaturaRepository,
                        PersonaRepository personaRepository,
                        QuestionBankRepository questionBankRepository) {
        this.tareaRepository = tareaRepository;
        this.asignaturaRepository = asignaturaRepository;
        this.personaRepository = personaRepository;
        this.questionBankRepository = questionBankRepository;
    }

    public List<TareaDTO> findByAsignatura(Long asignaturaId) {
        return tareaRepository.findByAsignaturaIdOrderByFechaEntregaAsc(asignaturaId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public TareaDTO findById(Long id) {
        return toDTO(tareaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tarea no encontrada")));
    }

    @Transactional
    public TareaDTO create(TareaDTO dto, String username) {
        Asignatura asignatura = asignaturaRepository.findById(dto.getAsignaturaId())
                .orElseThrow(() -> new RuntimeException("Asignatura no encontrada"));
        Persona creador = personaRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        Tarea t = new Tarea();
        t.setTitulo(InputSanitizer.sanitize(dto.getTitulo()));
        t.setDescripcion(InputSanitizer.sanitize(dto.getDescripcion()));
        t.setFechaCreacion(LocalDateTime.now());
        t.setFechaEntrega(LocalDateTime.parse(dto.getFechaEntrega()));
        t.setPuntuacionMaxima(dto.getPuntuacionMaxima() != null ? dto.getPuntuacionMaxima() : 10.0);
        t.setTipoTarea(dto.getTipoTarea() != null
                ? Tarea.TipoTarea.valueOf(dto.getTipoTarea())
                : Tarea.TipoTarea.TAREA);
        t.setAsignatura(asignatura);
        t.setCreador(creador);

        if (t.getTipoTarea() == Tarea.TipoTarea.EVALUACION && dto.getEvaluationConfig() != null) {
            EvaluationConfigDTO configDto = dto.getEvaluationConfig();
            EvaluationConfig config = new EvaluationConfig();
            config.setTotalQuestions(configDto.getTotalQuestions());
            config.setUseQuestionBank(configDto.getUseQuestionBank() != null ? configDto.getUseQuestionBank() : false);
            config.setRandomMode(configDto.getRandomMode() != null ? configDto.getRandomMode() : false);
            config.setTarea(t);

            if (config.getUseQuestionBank() && configDto.getBankConfigs() != null) {
                for (EvaluationBankConfigDTO bConfigDto : configDto.getBankConfigs()) {
                    QuestionBank bank = questionBankRepository.findById(bConfigDto.getQuestionBankId())
                            .orElseThrow(() -> new RuntimeException("QuestionBank no encontrado: " + bConfigDto.getQuestionBankId()));
                    EvaluationBankConfig bConfig = new EvaluationBankConfig();
                    bConfig.setQuestionBank(bank);
                    bConfig.setQuestionCount(bConfigDto.getQuestionCount());
                    config.addBankConfig(bConfig);
                }
            }
            t.setEvaluationConfig(config);
        }

        return toDTO(tareaRepository.save(t));
    }

    @Transactional
    public void delete(Long id) {
        if (!tareaRepository.existsById(id))
            throw new RuntimeException("Tarea no encontrada");
        tareaRepository.deleteById(id);
    }

    private TareaDTO toDTO(Tarea t) {
        TareaDTO dto = new TareaDTO();
        dto.setId(t.getId());
        dto.setTitulo(t.getTitulo());
        dto.setDescripcion(t.getDescripcion());
        dto.setFechaCreacion(t.getFechaCreacion().toString());
        dto.setFechaEntrega(t.getFechaEntrega().toString());
        dto.setPuntuacionMaxima(t.getPuntuacionMaxima());
        dto.setTipoTarea(t.getTipoTarea() != null ? t.getTipoTarea().name() : "TAREA");
        dto.setAsignaturaId(t.getAsignatura().getId());
        dto.setAsignaturaNombre(t.getAsignatura().getNombre());
        dto.setCreadorId(t.getCreador().getId());
        dto.setCreadorNombre(t.getCreador().getNombreCompleto());
        dto.setTotalEntregas(t.getEntregas() != null ? t.getEntregas().size() : 0);

        if (t.getEvaluationConfig() != null) {
            EvaluationConfigDTO configDto = new EvaluationConfigDTO();
            configDto.setId(t.getEvaluationConfig().getId());
            configDto.setTotalQuestions(t.getEvaluationConfig().getTotalQuestions());
            configDto.setUseQuestionBank(t.getEvaluationConfig().getUseQuestionBank());
            configDto.setRandomMode(t.getEvaluationConfig().getRandomMode());
            
            List<EvaluationBankConfigDTO> bankConfigDtos = t.getEvaluationConfig().getBankConfigs().stream().map(bc -> {
                EvaluationBankConfigDTO bcDto = new EvaluationBankConfigDTO();
                bcDto.setId(bc.getId());
                bcDto.setQuestionBankId(bc.getQuestionBank().getId());
                bcDto.setQuestionCount(bc.getQuestionCount());
                return bcDto;
            }).collect(Collectors.toList());
            
            configDto.setBankConfigs(bankConfigDtos);
            dto.setEvaluationConfig(configDto);
        }

        return dto;
    }
}
