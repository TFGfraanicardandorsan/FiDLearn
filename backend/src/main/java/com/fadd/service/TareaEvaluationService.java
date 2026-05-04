package com.fadd.service;

import com.fadd.models.EvaluationBankConfig;
import com.fadd.models.EvaluationConfig;
import com.fadd.models.Question;
import com.fadd.models.Tarea;
import com.fadd.repository.TareaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class TareaEvaluationService {

    private final TareaRepository tareaRepository;

    @Autowired
    public TareaEvaluationService(TareaRepository tareaRepository) {
        this.tareaRepository = tareaRepository;
    }

    public List<Question> generateExamQuestions(Long tareaId) {
        Tarea tarea = tareaRepository.findById(tareaId)
                .orElseThrow(() -> new IllegalArgumentException("Tarea no encontrada"));

        if (tarea.getTipoTarea() != Tarea.TipoTarea.EVALUACION) {
            throw new IllegalStateException("La tarea no es del tipo EVALUACION.");
        }

        EvaluationConfig config = tarea.getEvaluationConfig();
        if (config == null || !config.getUseQuestionBank() || config.getBankConfigs().isEmpty()) {
            throw new IllegalStateException("La evaluación no está configurada para usar bancos de preguntas o no tiene configs.");
        }

        List<Question> selectedQuestions = new ArrayList<>();
        Set<UUID> selectedQuestionIds = new HashSet<>();
        
        boolean hasSpecificDistribution = config.getBankConfigs().stream()
                .anyMatch(c -> c.getQuestionCount() != null);

        if (hasSpecificDistribution) {
            // Case A: specific distribution per bank
            for (EvaluationBankConfig bConfig : config.getBankConfigs()) {
                int count = bConfig.getQuestionCount() != null ? bConfig.getQuestionCount() : 0;
                if (count == 0) continue;

                List<Question> bankQuestions = new ArrayList<>(bConfig.getQuestionBank().getQuestions());
                // Exclude already selected questions
                bankQuestions.removeIf(q -> selectedQuestionIds.contains(q.getId()));

                if (bankQuestions.size() < count) {
                    throw new IllegalStateException("Not enough unique questions in bank " + bConfig.getQuestionBank().getName() + ". Requested " + count + " but found " + bankQuestions.size());
                }

                Collections.shuffle(bankQuestions);
                List<Question> chosen = bankQuestions.subList(0, count);
                selectedQuestions.addAll(chosen);
                chosen.forEach(q -> selectedQuestionIds.add(q.getId()));
            }

            // Fill remaining if total_questions > sum(configs)
            if (selectedQuestions.size() < config.getTotalQuestions()) {
                 int remaining = config.getTotalQuestions() - selectedQuestions.size();
                 List<Question> allRemaining = getAllUniqueQuestionsFromConfigs(config.getBankConfigs());
                 allRemaining.removeIf(q -> selectedQuestionIds.contains(q.getId()));
                 
                 if (allRemaining.size() < remaining) {
                     throw new IllegalStateException("Not enough total questions to fill the exam. Needs " + remaining + " more.");
                 }
                 Collections.shuffle(allRemaining);
                 selectedQuestions.addAll(allRemaining.subList(0, remaining));
            }

        } else {
            // Case B: global random selection
            List<Question> allQuestions = getAllUniqueQuestionsFromConfigs(config.getBankConfigs());
            if (allQuestions.size() < config.getTotalQuestions()) {
                throw new IllegalStateException("Not enough total questions across all banks. Requested " + config.getTotalQuestions() + " but found " + allQuestions.size());
            }
            Collections.shuffle(allQuestions);
            selectedQuestions.addAll(allQuestions.subList(0, config.getTotalQuestions()));
        }

        if (config.getRandomMode()) {
            Collections.shuffle(selectedQuestions);
        }

        return selectedQuestions;
    }

    private List<Question> getAllUniqueQuestionsFromConfigs(List<EvaluationBankConfig> configs) {
        Set<Question> uniqueQuestions = new HashSet<>();
        for (EvaluationBankConfig config : configs) {
            uniqueQuestions.addAll(config.getQuestionBank().getQuestions());
        }
        return new ArrayList<>(uniqueQuestions);
    }
}
