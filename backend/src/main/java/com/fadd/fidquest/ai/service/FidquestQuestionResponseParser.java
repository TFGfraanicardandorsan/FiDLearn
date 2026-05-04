package com.fadd.fidquest.ai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fadd.fidquest.ai.dto.FidquestQuestionBatchDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionOptionDraft;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.Objects;

@Component
public class FidquestQuestionResponseParser {

    private static final Pattern BLOCK_SEPARATOR = Pattern.compile("(?m)^\\s*---+\\s*$");
    private static final Pattern KEY_VALUE_PATTERN = Pattern.compile(
            "(?i)^(pregunta|question|enunciado|correcta|answer|respuesta|explicacion|explanation|justificacion|a|b|c|d)\\s*[:=-]\\s*(.+)$");
    private static final Pattern OPTION_PATTERN = Pattern.compile("(?i)^(?:([A-D])|([1-4]))\\s*[\\).:-]\\s*(.+)$");
    private static final Pattern ANSWER_PATTERN = Pattern.compile("\\b([A-D])\\b|\\b([1-4])\\b");

    private final ObjectMapper objectMapper = new ObjectMapper();

    public FidquestQuestionBatchDraft parseBatch(String rawContent) {
        return new FidquestQuestionBatchDraft(parseQuestionDrafts(rawContent));
    }

    public List<FidquestQuestionDraft> parseQuestionDrafts(String rawContent) {
        if (!StringUtils.hasText(rawContent)) {
            return List.of();
        }

        String cleanedContent = stripCodeFences(rawContent);
        List<FidquestQuestionDraft> jsonDrafts = parseJsonDrafts(cleanedContent);
        if (!jsonDrafts.isEmpty()) {
            return jsonDrafts;
        }

        return parseTextDrafts(cleanedContent);
    }

    private List<FidquestQuestionDraft> parseJsonDrafts(String cleanedContent) {
        try {
            JsonNode root = objectMapper.readTree(cleanedContent);
            if (root == null) {
                return List.of();
            }

            if (root.isArray()) {
                return parseQuestionNodes(root);
            }

            JsonNode preguntasNode = root.get("preguntas");
            if (preguntasNode != null && preguntasNode.isArray()) {
                return parseQuestionNodes(preguntasNode);
            }

            FidquestQuestionDraft singleDraft = parseQuestionNode(root);
            return singleDraft != null ? List.of(singleDraft) : List.of();
        } catch (Exception exception) {
            return List.of();
        }
    }

    private List<FidquestQuestionDraft> parseQuestionNodes(JsonNode questionNodes) {
        List<FidquestQuestionDraft> drafts = new ArrayList<>();
        for (JsonNode questionNode : questionNodes) {
            FidquestQuestionDraft draft = parseQuestionNode(questionNode);
            if (draft != null) {
                drafts.add(draft);
            }
        }
        return drafts;
    }

    private FidquestQuestionDraft parseQuestionNode(JsonNode questionNode) {
        String pregunta = readFirstText(questionNode, "pregunta", "question", "enunciado", "texto");
        String explicacion = readFirstText(questionNode, "explicacion", "explanation", "justificacion");
        String correcta = normalizeCorrectAnswer(readFirstText(questionNode, "correcta", "answer", "respuesta"));

        List<FidquestQuestionOptionDraft> opciones = readOptions(questionNode);
        if (!StringUtils.hasText(pregunta) || !StringUtils.hasText(correcta) || opciones.size() < 4) {
            return null;
        }

        return new FidquestQuestionDraft(
                pregunta.trim(),
                List.copyOf(opciones.subList(0, 4)),
                correcta,
                StringUtils.hasText(explicacion) ? explicacion.trim() : null
        );
    }

    private List<FidquestQuestionOptionDraft> readOptions(JsonNode questionNode) {
        List<String> texts = new ArrayList<>();

        JsonNode optionsArray = firstArrayNode(questionNode, "opciones", "options");
        if (optionsArray != null) {
            for (JsonNode optionNode : optionsArray) {
                String optionText = readFirstText(optionNode, "texto", "text", "contenido", "value", "option");
                if (!StringUtils.hasText(optionText) && optionNode != null && optionNode.isTextual()) {
                    optionText = optionNode.asText();
                }
                if (StringUtils.hasText(optionText)) {
                    texts.add(optionText.trim());
                }
            }
        }

        if (texts.size() < 4) {
            texts = new ArrayList<>(texts);
            for (String key : List.of("a", "b", "c", "d")) {
                if (texts.size() >= 4) {
                    break;
                }
                String optionText = readFirstText(questionNode, key, key.toUpperCase(Locale.ROOT));
                if (StringUtils.hasText(optionText)) {
                    texts.add(optionText.trim());
                }
            }
        }

        if (texts.size() < 4) {
            return List.of();
        }

        List<FidquestQuestionOptionDraft> opciones = new ArrayList<>(4);
        for (int index = 0; index < 4; index++) {
            opciones.add(new FidquestQuestionOptionDraft(canonicalLabel(index), texts.get(index)));
        }
        return opciones;
    }

    private JsonNode firstArrayNode(JsonNode node, String... fieldNames) {
        for (String fieldName : fieldNames) {
            JsonNode fieldNode = node.get(fieldName);
            if (fieldNode != null && fieldNode.isArray()) {
                return fieldNode;
            }
        }
        return null;
    }

    private List<FidquestQuestionDraft> parseTextDrafts(String cleanedContent) {
        String[] blocks = BLOCK_SEPARATOR.split(cleanedContent.trim());
        List<FidquestQuestionDraft> drafts = new ArrayList<>();
        for (String block : blocks) {
            FidquestQuestionDraft draft = parseTextBlock(block);
            if (draft != null) {
                drafts.add(draft);
            }
        }
        return drafts;
    }

    private FidquestQuestionDraft parseTextBlock(String block) {
        if (!StringUtils.hasText(block)) {
            return null;
        }

        String pregunta = null;
        String correcta = null;
        String explicacion = null;
        StringBuilder explanationBuilder = new StringBuilder();
        String[] optionTexts = new String[4];

        for (String rawLine : block.lines().map(String::trim).toList()) {
            if (!StringUtils.hasText(rawLine)) {
                continue;
            }

            Matcher keyMatcher = KEY_VALUE_PATTERN.matcher(rawLine);
            if (keyMatcher.matches()) {
                String key = normalizeKey(keyMatcher.group(1));
                String value = keyMatcher.group(2).trim();
                switch (key) {
                    case "pregunta", "question", "enunciado" -> pregunta = appendValue(pregunta, value);
                    case "correcta", "answer", "respuesta" -> correcta = value;
                    case "explicacion", "explanation", "justificacion" -> {
                        explanationBuilder = appendLine(explanationBuilder, value);
                        explicacion = explanationBuilder.toString();
                    }
                    case "a", "b", "c", "d" -> optionTexts[optionIndex(key)] = value;
                    default -> {
                    }
                }
                continue;
            }

            Matcher optionMatcher = OPTION_PATTERN.matcher(rawLine);
            if (optionMatcher.matches()) {
                String letter = StringUtils.hasText(optionMatcher.group(1)) ? optionMatcher.group(1) : optionMatcher.group(2);
                String value = optionMatcher.group(3).trim();
                optionTexts[optionIndex(letter)] = value;
                continue;
            }

            if (pregunta == null) {
                pregunta = rawLine;
                continue;
            }

            if (explanationBuilder.length() > 0) {
                explanationBuilder = appendLine(explanationBuilder, rawLine);
                explicacion = explanationBuilder.toString();
            }
        }

        if (!StringUtils.hasText(pregunta) || !StringUtils.hasText(correcta)) {
            return null;
        }

        List<FidquestQuestionOptionDraft> opciones = new ArrayList<>(4);
        for (int index = 0; index < optionTexts.length; index++) {
            if (!StringUtils.hasText(optionTexts[index])) {
                return null;
            }
            opciones.add(new FidquestQuestionOptionDraft(canonicalLabel(index), optionTexts[index].trim()));
        }

        String preguntaNormalizada = Objects.requireNonNull(pregunta, "pregunta no puede ser null").trim();
        String explicacionNormalizada = explicacion == null ? null : StringUtils.hasText(explicacion) ? explicacion.trim() : null;

        return new FidquestQuestionDraft(preguntaNormalizada,List.copyOf(opciones), normalizeCorrectAnswer(correcta),explicacionNormalizada);
    }

    private String readFirstText(JsonNode node, String... fieldNames) {
        if (node == null) {
            return null;
        }

        for (String fieldName : fieldNames) {
            JsonNode fieldNode = node.get(fieldName);
            if (fieldNode != null && fieldNode.isTextual() && StringUtils.hasText(fieldNode.asText())) {
                return fieldNode.asText();
            }
        }
        return null;
    }

    private String normalizeCorrectAnswer(String value) {
        if (!StringUtils.hasText(value)) {
            return null;
        }

        String normalized = stripAccents(value).toUpperCase(Locale.ROOT);
        Matcher matcher = ANSWER_PATTERN.matcher(normalized);
        if (matcher.find()) {
            String letter = matcher.group(1);
            if (StringUtils.hasText(letter)) {
                return letter;
            }

            String numeric = matcher.group(2);
            if (StringUtils.hasText(numeric)) {
                return switch (numeric) {
                    case "1" -> "A";
                    case "2" -> "B";
                    case "3" -> "C";
                    case "4" -> "D";
                    default -> null;
                };
            }
        }
        return null;
    }

    private String appendValue(String currentValue, String nextValue) {
        if (!StringUtils.hasText(currentValue)) {
            return nextValue;
        }
        if (!StringUtils.hasText(nextValue)) {
            return currentValue;
        }
        return currentValue + " " + nextValue;
    }

    private StringBuilder appendLine(StringBuilder builder, String line) {
        if (builder == null) {
            builder = new StringBuilder();
        }
        if (builder.length() > 0) {
            builder.append(' ');
        }
        builder.append(line);
        return builder;
    }

    private int optionIndex(String label) {
        return switch (normalizeKey(label)) {
            case "a" -> 0;
            case "b" -> 1;
            case "c" -> 2;
            case "d" -> 3;
            default -> throw new IllegalStateException("Etiqueta de opcion no valida: " + label);
        };
    }

    private String canonicalLabel(int index) {
        return String.valueOf((char) ('A' + index));
    }

    private String normalizeKey(String value) {
        return stripAccents(value).trim().toLowerCase(Locale.ROOT).replace(" ", "");
    }

    private String stripAccents(String value) {
        return java.text.Normalizer.normalize(value, java.text.Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "");
    }

    private String stripCodeFences(String rawContent) {
        String cleaned = rawContent.trim();
        if (cleaned.startsWith("```")) {
            int firstBreak = cleaned.indexOf('\n');
            if (firstBreak >= 0) {
                cleaned = cleaned.substring(firstBreak + 1);
            }
        }
        cleaned = cleaned.replaceAll("(?s)\\s*```\\s*$", "").trim();
        return cleaned;
    }
}