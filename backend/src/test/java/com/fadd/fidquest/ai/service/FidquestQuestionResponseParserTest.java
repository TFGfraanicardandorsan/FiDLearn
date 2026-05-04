package com.fadd.fidquest.ai.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class FidquestQuestionResponseParserTest {

    private final FidquestQuestionResponseParser parser = new FidquestQuestionResponseParser();

    @Test
    void parseQuestionDraftsUnderstandsStructuredTextBlocks() {
        String rawContent = """
                PREGUNTA: What is the capital of France?
                A: Madrid
                B: Paris
                C: Rome
                D: Berlin
                CORRECTA: B
                EXPLICACION: Paris is the capital.
                ---
                PREGUNTA: Which planet is the largest?
                A: Earth
                B: Jupiter
                C: Mars
                D: Venus
                CORRECTA: B
                EXPLICACION: Jupiter is the largest planet.
                """;

        var drafts = parser.parseQuestionDrafts(rawContent);

        assertEquals(2, drafts.size());
        assertEquals("What is the capital of France?", drafts.get(0).pregunta());
        assertEquals("B", drafts.get(0).correcta());
        assertEquals(4, drafts.get(0).opciones().size());
        assertEquals("Jupiter is the largest planet.", drafts.get(1).explicacion());
    }

    @Test
    void parseQuestionDraftsUnderstandsJsonFallback() {
        String rawContent = """
                {
                  "preguntas": [
                    {
                      "pregunta": "What is 2 + 2?",
                      "opciones": [
                        {"texto": "1"},
                        {"texto": "2"},
                        {"texto": "3"},
                        {"texto": "4"}
                      ],
                      "correcta": "4",
                      "explicacion": "Because 2 + 2 equals 4."
                    }
                  ]
                }
                """;

        var drafts = parser.parseQuestionDrafts(rawContent);

        assertEquals(1, drafts.size());
        assertEquals("What is 2 + 2?", drafts.get(0).pregunta());
        assertEquals("D", drafts.get(0).correcta());
        assertTrue(drafts.get(0).opciones().stream().allMatch(option -> option.etiqueta() != null));
    }
}