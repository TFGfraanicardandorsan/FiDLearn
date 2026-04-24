package com.fadd.dto;

import com.fadd.enums.QuestionType;
import lombok.Data;

import java.util.List;
import java.util.UUID;

@Data
public class QuestionDTO {
    private UUID id;
    private QuestionType type;
    private String text;
    private List<String> options;
    private List<String> correctAnswers;
    private String topic;
    private String source;
}
