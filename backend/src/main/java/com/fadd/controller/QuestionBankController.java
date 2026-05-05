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
}
