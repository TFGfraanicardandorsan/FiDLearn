package com.fadd.controller;

import com.fadd.dto.AggregateBanksRequest;
import com.fadd.dto.QuestionBankDTO;
import com.fadd.dto.QuestionDTO;
import com.fadd.models.Question;
import com.fadd.models.QuestionBank;
import com.fadd.service.QuestionBankService;
import com.fadd.service.QuestionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class QuestionBankController {

    private final QuestionService questionService;
    private final QuestionBankService questionBankService;

    public QuestionBankController(QuestionService questionService, QuestionBankService questionBankService) {
        this.questionService = questionService;
        this.questionBankService = questionBankService;
    }

    @PostMapping("/questions/import")
    public ResponseEntity<List<Question>> importQuestions(@RequestBody List<QuestionDTO> questions) {
        List<Question> imported = questionService.importQuestions(questions);
        return ResponseEntity.ok(imported);
    }

    @PostMapping("/banks")
    public ResponseEntity<QuestionBank> createBank(@RequestBody QuestionBankDTO bankDTO) {
        QuestionBank bank = questionBankService.createBank(bankDTO);
        return ResponseEntity.ok(bank);
    }

    @GetMapping("/banks")
    public ResponseEntity<List<QuestionBank>> getBanks() {
        return ResponseEntity.ok(questionBankService.getAllBanks());
    }

    @PostMapping("/banks/aggregate")
    public ResponseEntity<QuestionBank> aggregateBanks(@RequestBody AggregateBanksRequest request) {
        List<UUID> bankIds = request.getBankIds().stream()
                .map(UUID::fromString)
                .toList();
        QuestionBank bank = questionBankService.aggregateBanks(request.getName(),request.getDescription(),
                request.getTopic(),bankIds);
        return ResponseEntity.ok(bank);
    }

    @GetMapping("/banks/{id}")
    public ResponseEntity<QuestionBank> getBank(@PathVariable UUID id) {
        return questionBankService.getBank(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/banks/{id}/questions")
    public ResponseEntity<QuestionBank> addQuestionToBank(
            @PathVariable UUID id,
            @RequestBody QuestionDTO questionDTO
    ) {
        return questionBankService.getBank(id)
                .map(bank -> {
                    Question question = questionService.saveOrGetQuestion(questionDTO);
                    QuestionBank updated = questionBankService.addQuestionToBank(bank, question);
                    return ResponseEntity.ok(updated);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/questions/{id}")
    public ResponseEntity<Question> updateQuestion(
            @PathVariable UUID id,
            @RequestBody QuestionDTO questionDTO
    ) {
        try {
            return questionService.updateQuestion(id, questionDTO)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(409).build();
        }
    }

    @DeleteMapping("/banks/{bankId}/questions/{questionId}")
    public ResponseEntity<QuestionBank> removeQuestionFromBank(
            @PathVariable UUID bankId,
            @PathVariable UUID questionId
    ) {
        return questionBankService.getBank(bankId)
                .flatMap(bank -> questionService.getQuestion(questionId)
                        .map(question -> {
                            QuestionBank updated = questionBankService.removeQuestionFromBank(bank, question);
                            return ResponseEntity.ok(updated);
                        }))
                .orElse(ResponseEntity.notFound().build());
    }
}
