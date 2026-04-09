package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.dto.FidquestQuestionBatchDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionOptionDraft;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class FidquestQuestionDraftMapperTest {

    private final FidquestQuestionDraftMapper mapper = new FidquestQuestionDraftMapper();

    @Test
    void normalizeBatchCanonicalizesOptionsAndAnswer() {
        FidquestQuestionBatchDraft normalized = mapper.normalizeBatch(new FidquestQuestionBatchDraft(List.of(
                new FidquestQuestionDraft(
                        "  What is the capital of France?  ",
                        List.of(
                                new FidquestQuestionOptionDraft("x", "  Madrid  "),
                                new FidquestQuestionOptionDraft("y", "  Paris  "),
                                new FidquestQuestionOptionDraft("z", "  Rome  "),
                                new FidquestQuestionOptionDraft("w", "  Berlin  ")
                        ),
                        "  opción b  ",
                        "  Paris is the capital.  "
                )
        )));

        FidquestQuestionDraft question = normalized.preguntas().get(0);
        assertEquals("What is the capital of France?", question.pregunta());
        assertEquals("B", question.correcta());
        assertEquals("Paris is the capital.", question.explicacion());
        assertEquals("A", question.opciones().get(0).etiqueta());
        assertEquals("Madrid", question.opciones().get(0).texto());
        assertEquals("B", question.opciones().get(1).etiqueta());
        assertEquals("Paris", question.opciones().get(1).texto());
    }

    @Test
    void normalizeBatchRejectsQuestionsWithWrongOptionCount() {
        IllegalStateException exception = assertThrows(IllegalStateException.class, () -> mapper.normalizeBatch(
                new FidquestQuestionBatchDraft(List.of(
                        new FidquestQuestionDraft(
                                "Question",
                                List.of(
                                        new FidquestQuestionOptionDraft("A", "One"),
                                        new FidquestQuestionOptionDraft("B", "Two"),
                                        new FidquestQuestionOptionDraft("C", "Three")
                                ),
                                "A",
                                "Explanation"
                        )
                ))));

                assertEquals("El modelo no devolvio preguntas validas", exception.getMessage());
    }

    @Test
    void normalizeBatchSkipsInvalidQuestionsAndTrimsExtraOptions() {
        FidquestQuestionBatchDraft normalized = mapper.normalizeBatch(new FidquestQuestionBatchDraft(List.of(
                new FidquestQuestionDraft(
                        "Question with extra options",
                        List.of(
                                new FidquestQuestionOptionDraft("A", "One"),
                                new FidquestQuestionOptionDraft("B", "Two"),
                                new FidquestQuestionOptionDraft("C", "Three"),
                                new FidquestQuestionOptionDraft("D", "Four"),
                                new FidquestQuestionOptionDraft("E", "Five")
                        ),
                        "D",
                        "Explanation"
                ),
                new FidquestQuestionDraft(
                        "Invalid question",
                        List.of(
                                new FidquestQuestionOptionDraft("A", "One"),
                                new FidquestQuestionOptionDraft("B", "Two"),
                                new FidquestQuestionOptionDraft("C", "Three")
                        ),
                        "A",
                        "Explanation"
                )
        )));

        assertEquals(1, normalized.preguntas().size());
        assertEquals(4, normalized.preguntas().get(0).opciones().size());
        assertEquals("D", normalized.preguntas().get(0).correcta());
    }

    @Test
    void toPublicViewOmitsCorrectAnswer() {
        var view = mapper.toPublicView(new FidquestQuestionBatchDraft(List.of(
                new FidquestQuestionDraft(
                        "Question",
                        List.of(
                                new FidquestQuestionOptionDraft("A", "One"),
                                new FidquestQuestionOptionDraft("B", "Two"),
                                new FidquestQuestionOptionDraft("C", "Three"),
                                new FidquestQuestionOptionDraft("D", "Four")
                        ),
                        "D",
                        "Explanation"
                )
        )));

        assertEquals(1, view.preguntas().size());
        assertEquals("Question", view.preguntas().get(0).pregunta());
        assertEquals(4, view.preguntas().get(0).opciones().size());
        assertEquals("Explanation", view.preguntas().get(0).explicacion());
    }
}