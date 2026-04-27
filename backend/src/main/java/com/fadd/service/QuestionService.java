package com.fadd.service;

import com.fadd.dto.QuestionDTO;
import com.fadd.models.Question;
import com.fadd.repository.QuestionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;

    @Autowired
    public QuestionService(QuestionRepository questionRepository) {
        this.questionRepository = questionRepository;
    }

    @Transactional
    public List<Question> importQuestions(List<QuestionDTO> questionDTOs) {
        List<Question> importedQuestions = new ArrayList<>();

        for (QuestionDTO dto : questionDTOs) {
            String hash = generateHash(dto);
            
            Optional<Question> existingQuestion = questionRepository.findByHash(hash);
            if (existingQuestion.isEmpty()) {
                Question question = new Question();
                question.setType(dto.getType());
                question.setText(normalizeString(dto.getText()));
                question.setOptions(normalizeOptions(dto.getOptions()));
                question.setCorrectAnswers(normalizeOptions(dto.getCorrectAnswers()));
                question.setTopic(dto.getTopic());
                question.setSource(dto.getSource());
                question.setHash(hash);
                
                importedQuestions.add(questionRepository.save(question));
            } else {
                importedQuestions.add(existingQuestion.get());
            }
        }
        
        return importedQuestions;
    }

    public String generateHash(QuestionDTO dto) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            
            StringBuilder rawContent = new StringBuilder();
            rawContent.append(dto.getType() != null ? dto.getType().name() : "");
            rawContent.append(normalizeString(dto.getText()));
            
            List<String> sortedOptions = normalizeOptions(dto.getOptions());
            if (sortedOptions != null) {
                for (String option : sortedOptions) {
                    rawContent.append(option);
                }
            }

            byte[] encodedhash = digest.digest(rawContent.toString().getBytes(StandardCharsets.UTF_8));
            return bytesToHex(encodedhash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not found", e);
        }
    }

    private String normalizeString(String input) {
        if (input == null) return "";
        return input.trim().replaceAll("\\s+", " ").toLowerCase();
    }

    private List<String> normalizeOptions(List<String> options) {
        if (options == null || options.isEmpty()) {
            return new ArrayList<>();
        }
        List<String> normalized = options.stream()
                .map(this::normalizeString)
                .collect(Collectors.toList());
        Collections.sort(normalized);
        return normalized;
    }

    private String bytesToHex(byte[] hash) {
        StringBuilder hexString = new StringBuilder(2 * hash.length);
        for (byte b : hash) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) {
                hexString.append('0');
            }
            hexString.append(hex);
        }
        return hexString.toString();
    }
}
