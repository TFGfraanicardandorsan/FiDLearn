package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.dto.FidquestQuestionBatchDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionBatchView;
import com.fadd.fidquest.ai.dto.FidquestQuestionDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionOptionDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionOptionView;
import com.fadd.fidquest.ai.dto.FidquestQuestionView;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class FidquestQuestionDraftMapper {

    private static final Pattern ANSWER_PATTERN = Pattern.compile("\\b([A-D])\\b");

    public FidquestQuestionBatchDraft normalizeBatch(FidquestQuestionBatchDraft batchDraft) {
        if (batchDraft == null || batchDraft.preguntas() == null || batchDraft.preguntas().isEmpty()) {
            throw new IllegalStateException("El modelo no devolvio preguntas validas");
        }

        List<FidquestQuestionDraft> normalizedQuestions = new ArrayList<>();
        for (FidquestQuestionDraft questionDraft : batchDraft.preguntas()) {
            try {
                normalizedQuestions.add(normalizeQuestion(questionDraft));
            } catch (RuntimeException exception) {
                continue;
            }
        }

        if (normalizedQuestions.isEmpty()) {
            throw new IllegalStateException("El modelo no devolvio preguntas validas");
        }

        return new FidquestQuestionBatchDraft(normalizedQuestions);
    }

    public FidquestQuestionBatchView toPublicView(FidquestQuestionBatchDraft batchDraft) {
        return toPublicViewNormalizedBatch(normalizeBatch(batchDraft));
    }

    public FidquestQuestionDraft normalizeQuestion(FidquestQuestionDraft questionDraft) {
        if (questionDraft == null) {
            throw new IllegalStateException("El modelo devolvio una pregunta vacia");
        }

        String pregunta = requireText(questionDraft.pregunta(), "pregunta").trim();
        String explicacion = StringUtils.hasText(questionDraft.explicacion()) ? questionDraft.explicacion().trim() : null;
        String correcta = normalizeCorrectAnswer(questionDraft.correcta());
        List<FidquestQuestionOptionDraft> opciones = normalizeOptions(questionDraft.opciones());

        return new FidquestQuestionDraft(pregunta, opciones, correcta, explicacion);
    }

    public FidquestQuestionView toPublicView(FidquestQuestionDraft questionDraft) {
        FidquestQuestionDraft normalizedQuestion = normalizeQuestion(questionDraft);
        return toPublicViewNormalizedQuestion(normalizedQuestion);
    }

    public FidquestQuestionView toPublicViewNormalizedQuestion(FidquestQuestionDraft normalizedQuestion) {
        List<FidquestQuestionOptionView> opciones = normalizedQuestion.opciones().stream()
                .map(option -> new FidquestQuestionOptionView(option.etiqueta(), option.texto()))
                .toList();
        return new FidquestQuestionView(normalizedQuestion.pregunta(), opciones, normalizedQuestion.explicacion());
    }

    public FidquestQuestionBatchView toPublicViewNormalizedBatch(FidquestQuestionBatchDraft normalizedBatch) {
        if (normalizedBatch == null || normalizedBatch.preguntas() == null || normalizedBatch.preguntas().isEmpty()) {
            throw new IllegalStateException("El modelo no devolvio preguntas validas");
        }

        List<FidquestQuestionView> preguntas = normalizedBatch.preguntas().stream()
                .map(this::toPublicViewNormalizedQuestion)
                .toList();
        return new FidquestQuestionBatchView(preguntas);
    }

    private List<FidquestQuestionOptionDraft> normalizeOptions(List<FidquestQuestionOptionDraft> options) {
        if (options == null || options.size() < 4) {
            throw new IllegalStateException("Cada pregunta debe contener al menos 4 opciones");
        }

        List<FidquestQuestionOptionDraft> normalizedOptions = new ArrayList<>(4);
        int limit = Math.min(options.size(), 4);
        for (int index = 0; index < limit; index++) {
            FidquestQuestionOptionDraft optionDraft = options.get(index);
            if (optionDraft == null) {
                throw new IllegalStateException("La opcion " + (index + 1) + " no puede ser nula");
            }

            String texto = requireText(optionDraft.texto(), "texto de la opcion " + (index + 1)).trim();
            normalizedOptions.add(new FidquestQuestionOptionDraft(canonicalLabel(index), texto));
        }

        return List.copyOf(normalizedOptions);
    }

    private String normalizeCorrectAnswer(String rawCorrectAnswer) {
        String normalized = requireText(rawCorrectAnswer, "correcta");
        String uppercase = stripAccents(normalized).toUpperCase(Locale.ROOT);

        Matcher matcher = ANSWER_PATTERN.matcher(uppercase);
        if (matcher.find()) {
            return matcher.group(1);
        }

        throw new IllegalStateException("La respuesta correcta debe ser una letra entre A y D");
    }

    private String requireText(String value, String fieldName) {
        if (!StringUtils.hasText(value)) {
            throw new IllegalStateException("El campo " + fieldName + " no puede estar vacio");
        }
        return value;
    }

    private String canonicalLabel(int index) {
        return String.valueOf((char) ('A' + index));
    }

    private String stripAccents(String value) {
        return Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "");
    }
}