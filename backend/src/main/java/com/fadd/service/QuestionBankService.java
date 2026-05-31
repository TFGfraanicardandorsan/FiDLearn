package com.fadd.service;

import com.fadd.dto.QuestionBankDTO;
import com.fadd.models.Question;
import com.fadd.models.QuestionBank;
import com.fadd.repository.QuestionBankRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class QuestionBankService {

    private final QuestionBankRepository questionBankRepository;

    public QuestionBankService(QuestionBankRepository questionBankRepository) {
        this.questionBankRepository = questionBankRepository;
    }

    @Transactional
    public QuestionBank createBank(QuestionBankDTO dto) {
        QuestionBank bank = new QuestionBank();
        bank.setName(dto.getName());
        bank.setDescription(dto.getDescription());
        bank.setTopic(dto.getTopic());
        return questionBankRepository.save(bank);
    }

    @Transactional
    public QuestionBank aggregateBanks(String name, String description, String topic, List<UUID> bankIds) {
        QuestionBank aggregateBank = new QuestionBank();
        aggregateBank.setName(name);
        aggregateBank.setDescription(description);
        aggregateBank.setTopic(topic);
        
        List<QuestionBank> sourceBanks = questionBankRepository.findAllById(bankIds);
        for (QuestionBank sourceBank : sourceBanks) {
            for (Question question : sourceBank.getQuestions()) {
                aggregateBank.addQuestion(question);
            }
        }
        
        return questionBankRepository.save(aggregateBank);
    }
    
    public Optional<QuestionBank> getBank(UUID id) {
        return questionBankRepository.findById(id);
    }

    public List<QuestionBank> getAllBanks() {
        return questionBankRepository.findAll();
    }

    @Transactional
    public QuestionBank addQuestionToBank(QuestionBank bank, Question question) {
        bank.addQuestion(question);
        return questionBankRepository.save(bank);
    }

    @Transactional
    public QuestionBank removeQuestionFromBank(QuestionBank bank, Question question) {
        bank.removeQuestion(question);
        return questionBankRepository.save(bank);
    }
}
