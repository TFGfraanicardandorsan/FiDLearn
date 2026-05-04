package com.fadd.service;

import com.fadd.dto.QuestionDTO;
import com.fadd.enums.QuestionType;
import com.fadd.models.Question;
import com.fadd.repository.QuestionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

public class QuestionServiceTest {

    @Mock
    private QuestionRepository questionRepository;

    @InjectMocks
    private QuestionService questionService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testHashGenerationIsConsistentAndNormalized() {
        QuestionDTO q1 = new QuestionDTO();
        q1.setType(QuestionType.TEST);
        q1.setText(" What is  2+2?   ");
        q1.setOptions(Arrays.asList("4 ", " 5", "3"));

        QuestionDTO q2 = new QuestionDTO();
        q2.setType(QuestionType.TEST);
        q2.setText("what is 2+2?");
        q2.setOptions(Arrays.asList("3", "4", "5"));

        String hash1 = questionService.generateHash(q1);
        String hash2 = questionService.generateHash(q2);

        assertEquals(hash1, hash2, "Hashes should match due to normalization and sorting");
    }

    @Test
    void testImportAvoidsDuplicates() {
        QuestionDTO q1 = new QuestionDTO();
        q1.setType(QuestionType.OPEN);
        q1.setText("Describe OOP");
        
        String hash = questionService.generateHash(q1);
        
        Question existing = new Question();
        existing.setHash(hash);
        
        when(questionRepository.findByHash(hash)).thenReturn(Optional.of(existing));
        
        List<Question> imported = questionService.importQuestions(List.of(q1));
        
        assertEquals(1, imported.size());
        assertEquals(existing, imported.get(0));
        verify(questionRepository, never()).save(any(Question.class));
    }
}
