package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.config.FidquestIngestionProperties;
import com.fadd.fidquest.ai.dto.FidquestPdfChunkDraft;
import com.fadd.fidquest.ai.dto.FidquestPdfPageDraft;
import com.fadd.fidquest.enums.DificultadFidquest;
import com.knuddels.jtokkit.api.EncodingType;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.document.Document;
import org.springframework.ai.tokenizer.JTokkitTokenCountEstimator;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.text.BreakIterator;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.stream.Collectors;

@Component
public class FidquestPdfChunker {

    private static final Logger log = LoggerFactory.getLogger(FidquestPdfChunker.class);

    private final FidquestIngestionProperties properties;
    private final JTokkitTokenCountEstimator tokenCountEstimator;
    private final TokenTextSplitter oversizedSentenceSplitter;

    public FidquestPdfChunker(FidquestIngestionProperties properties) {
        this.properties = properties;
        this.tokenCountEstimator = new JTokkitTokenCountEstimator(EncodingType.CL100K_BASE);
        this.oversizedSentenceSplitter = TokenTextSplitter.builder()
                .withChunkSize(properties.getMaxChunkTokens())
                .withMinChunkSizeChars(50)
                .withMinChunkLengthToEmbed(1)
                .withMaxNumChunks(10000)
                .withKeepSeparator(true)
                .build();
    }

    public List<FidquestPdfChunkDraft> split(List<FidquestPdfPageDraft> pages, DificultadFidquest difficulty) {
        long startedAt = System.nanoTime();
        List<FidquestPdfChunkDraft> chunks = new ArrayList<>();
        if (pages == null || pages.isEmpty()) {
            log.info("FiDQuest chunking skipped: no pages available, difficulty={}", difficulty);
            return chunks;
        }

        int maxChunkTokens = Math.max(100, properties.getMaxChunkTokens());
        int overlapTokens = Math.max(0, Math.min(properties.getChunkOverlapTokens(), maxChunkTokens / 2));
        int oversizedSentences = 0;

        List<ChunkUnit> currentUnits = new ArrayList<>();
        int currentTokens = 0;

        for (FidquestPdfPageDraft page : pages) {
            if (page == null || !StringUtils.hasText(page.texto())) {
                continue;
            }

            for (String sentence : splitIntoSentences(page.texto())) {
                if (estimateTokens(sentence) > maxChunkTokens) {
                    oversizedSentences++;
                }
                for (String unit : splitOversizedSentenceIfNeeded(sentence)) {
                    int unitTokens = estimateTokens(unit);
                    if (unitTokens == 0) {
                        continue;
                    }

                    if (!currentUnits.isEmpty() && currentTokens + unitTokens > maxChunkTokens) {
                        chunks.add(buildChunk(currentUnits, difficulty));
                        currentUnits = buildOverlapUnits(currentUnits, overlapTokens);
                        currentTokens = currentUnits.stream().mapToInt(ChunkUnit::tokens).sum();
                    }

                    currentUnits.add(new ChunkUnit(unit, unitTokens, page.numeroPagina(), page.numeroPagina()));
                    currentTokens += unitTokens;
                }
            }
        }

        if (!currentUnits.isEmpty()) {
            chunks.add(buildChunk(currentUnits, difficulty));
        }

        int totalChunkTokens = chunks.stream().mapToInt(chunk -> chunk.tokensEstimados() != null ? chunk.tokensEstimados() : 0).sum();
        int maxTokensObserved = chunks.stream().mapToInt(chunk -> chunk.tokensEstimados() != null ? chunk.tokensEstimados() : 0).max().orElse(0);

        log.info("FiDQuest chunking completed: pages={}, chunks={}, oversizedSentences={}, totalChunkTokens={}, maxChunkTokens={}, overlapTokens={}, difficulty={}, elapsedMs={}",
                pages.size(), chunks.size(), oversizedSentences, totalChunkTokens, maxTokensObserved,
                overlapTokens, difficulty, elapsedMillis(startedAt));

        return chunks;
    }

    private List<ChunkUnit> buildOverlapUnits(List<ChunkUnit> currentUnits, int overlapTokens) {
        if (overlapTokens <= 0 || currentUnits.isEmpty()) {
            return new ArrayList<>();
        }

        List<ChunkUnit> overlap = new ArrayList<>();
        int accumulatedTokens = 0;
        for (int index = currentUnits.size() - 1; index >= 0; index--) {
            ChunkUnit unit = currentUnits.get(index);
            overlap.add(0, unit);
            accumulatedTokens += unit.tokens();
            if (accumulatedTokens >= overlapTokens) {
                break;
            }
        }
        return overlap;
    }

    private FidquestPdfChunkDraft buildChunk(List<ChunkUnit> units, DificultadFidquest difficulty) {
        String texto = units.stream()
                .map(ChunkUnit::text)
                .filter(StringUtils::hasText)
                .collect(Collectors.joining(" "))
                .replaceAll("\\s+", " ")
                .trim();

        int tokensEstimados = units.stream().mapToInt(ChunkUnit::tokens).sum();
        Integer pageStart = units.stream().map(ChunkUnit::pageStart).filter(Objects::nonNull).findFirst().orElse(null);
        Integer pageEnd = units.stream().map(ChunkUnit::pageEnd).filter(Objects::nonNull).reduce((a, b) -> b).orElse(null);
        return new FidquestPdfChunkDraft(texto, pageStart, pageEnd, tokensEstimados, difficulty);
    }

    private List<String> splitIntoSentences(String text) {
        String normalized = normalizeWhitespace(text);
        if (!StringUtils.hasText(normalized)) {
            return Collections.emptyList();
        }

        BreakIterator iterator = BreakIterator.getSentenceInstance(Locale.forLanguageTag("es"));
        iterator.setText(normalized);

        List<String> sentences = new ArrayList<>();
        int start = iterator.first();
        for (int end = iterator.next(); end != BreakIterator.DONE; start = end, end = iterator.next()) {
            String sentence = normalized.substring(start, end).trim();
            if (StringUtils.hasText(sentence)) {
                sentences.add(sentence);
            }
        }
        return sentences;
    }

    private List<String> splitOversizedSentenceIfNeeded(String sentence) {
        if (estimateTokens(sentence) <= properties.getMaxChunkTokens()) {
            return List.of(sentence);
        }

        Document oversizedSentenceDocument = Document.builder()
                .text(Objects.requireNonNull(sentence))
                .build();

        return oversizedSentenceSplitter.apply(List.of(oversizedSentenceDocument)).stream()
                .map(Document::getText)
                .filter(StringUtils::hasText)
                .toList();
    }

    private String normalizeWhitespace(String value) {
        return value.replaceAll("\\s+", " ").trim();
    }

    private int estimateTokens(String text) {
        if (!StringUtils.hasText(text)) {
            return 0;
        }
        return tokenCountEstimator.estimate(text);
    }

    private long elapsedMillis(long startedAt) {
        return (System.nanoTime() - startedAt) / 1_000_000L;
    }

    private record ChunkUnit(String text, int tokens, Integer pageStart, Integer pageEnd) {
    }
}