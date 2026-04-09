package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.config.FidquestIngestionProperties;
import com.fadd.fidquest.ai.event.FidquestDocumentIndexRequestedEvent;
import com.fadd.fidquest.ai.dto.FidquestDocumentoIngestaResponse;
import com.fadd.fidquest.ai.dto.FidquestPdfChunkDraft;
import com.fadd.fidquest.ai.dto.FidquestPdfPageDraft;
import com.fadd.fidquest.entity.ChunkFidquest;
import com.fadd.fidquest.entity.DocumentoFidquest;
import com.fadd.fidquest.enums.DificultadFidquest;
import com.fadd.fidquest.enums.EstadoIndexacionFidquest;
import com.fadd.fidquest.enums.EstadoProcesamientoDocumentoFidquest;
import com.fadd.fidquest.repository.ChunkFidquestRepository;
import com.fadd.fidquest.repository.DocumentoFidquestRepository;
import com.fadd.models.Asignatura;
import com.fadd.models.Persona;
import com.fadd.repository.AsignaturaRepository;
import com.fadd.repository.PersonaRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;

@Service
public class FidquestDocumentIngestionService {

    private static final Logger log = LoggerFactory.getLogger(FidquestDocumentIngestionService.class);

    private final DocumentoFidquestRepository documentoRepository;
    private final ChunkFidquestRepository chunkRepository;
    private final PersonaRepository personaRepository;
    private final AsignaturaRepository asignaturaRepository;
    private final FidquestPdfChunker pdfChunker;
    private final FidquestIngestionProperties properties;
    private final ApplicationEventPublisher eventPublisher;
    private final TransactionTemplate transactionTemplate;

    public FidquestDocumentIngestionService(DocumentoFidquestRepository documentoRepository,
                                            ChunkFidquestRepository chunkRepository,
                                            PersonaRepository personaRepository,
                                            AsignaturaRepository asignaturaRepository,
                                            FidquestPdfChunker pdfChunker,
                                            FidquestIngestionProperties properties,
                                            ApplicationEventPublisher eventPublisher,
                                            PlatformTransactionManager transactionManager) {
        this.documentoRepository = documentoRepository;
        this.chunkRepository = chunkRepository;
        this.personaRepository = personaRepository;
        this.asignaturaRepository = asignaturaRepository;
        this.pdfChunker = pdfChunker;
        this.properties = properties;
        this.eventPublisher = eventPublisher;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
    }

    public FidquestDocumentoIngestaResponse ingestPdf(MultipartFile file, String username, Long asignaturaId,
                                                      String titulo, DificultadFidquest dificultadEstimada) {
        long startedAt = System.nanoTime();
        validateFile(file);

        log.info("FiDQuest ingestion started: fileName={}, sizeBytes={}, username={}, asignaturaId={}, difficulty={}",
            file.getOriginalFilename(), file.getSize(), username, asignaturaId, dificultadEstimada);

        Persona uploader = personaRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        Asignatura asignatura = asignaturaRepository.findById(asignaturaId)
                .orElseThrow(() -> new IllegalArgumentException("Asignatura no encontrada"));

        byte[] fileBytes = readBytes(file);
        String hashSha256 = sha256(fileBytes);

        Optional<DocumentoFidquest> existing = documentoRepository.findByHashSha256(hashSha256);
        if (existing.isPresent()) {
            DocumentoFidquest documento = existing.get();
            log.info("FiDQuest ingestion deduplicated: documentoId={}, chunks={}, estadoProcesamiento={}, estadoIndexacion={}, elapsedMs={}",
                documento.getId(),
                chunkRepository.findByDocumentoIdOrderByIndiceChunkAsc(documento.getId()).size(),
                documento.getEstadoProcesamiento(), documento.getEstadoIndexacion(),
                elapsedMillis(startedAt));
            return new FidquestDocumentoIngestaResponse(
                    documento.getId(),
                    documento.getNombreOriginal(),
                    documento.getNumeroPaginas(),
                    chunkRepository.findByDocumentoIdOrderByIndiceChunkAsc(documento.getId()).size(),
                    documento.getEstadoProcesamiento(),
                    documento.getEstadoIndexacion(),
                    true);
        }

        Path storedPath = storeFile(fileBytes, file.getOriginalFilename());
        DocumentoFidquest documento = new DocumentoFidquest();
        documento.setSubidoPor(uploader);
        documento.setAsignatura(asignatura);
        documento.setNombreOriginal(StringUtils.hasText(titulo) ? titulo : safeOriginalName(file.getOriginalFilename()));
        documento.setNombreAlmacenado(storedPath.getFileName().toString());
        documento.setRutaAlmacenamiento(storedPath.toString());
        documento.setMimeType(file.getContentType());
        documento.setTamanoBytes(file.getSize());
        documento.setHashSha256(hashSha256);
        documento.setEstadoProcesamiento(EstadoProcesamientoDocumentoFidquest.PROCESANDO);
        documento.setEstadoIndexacion(EstadoIndexacionFidquest.PENDIENTE);

        try {
            List<FidquestPdfPageDraft> pages = extractPdfPages(fileBytes);
            log.info("FiDQuest PDF pages extracted: pages={}, nonEmptyPages={}, elapsedMs={}",
                    pages.size(),
                    pages.stream().filter(page -> StringUtils.hasText(page.texto())).count(),
                    elapsedMillis(startedAt));

            List<FidquestPdfChunkDraft> chunkDrafts = pdfChunker.split(pages, dificultadEstimada);
            if (chunkDrafts.isEmpty()) {
                throw new IllegalStateException("El PDF no contiene texto indexable");
            }

            int totalChunkTokens = chunkDrafts.stream().mapToInt(chunk -> chunk.tokensEstimados() != null ? chunk.tokensEstimados() : 0).sum();
            log.info("FiDQuest chunk drafts prepared: pages={}, chunks={}, totalChunkTokens={}, averageTokensPerChunk={}, elapsedMs={}",
                    pages.size(), chunkDrafts.size(), totalChunkTokens,
                    chunkDrafts.isEmpty() ? 0 : totalChunkTokens / chunkDrafts.size(),
                    elapsedMillis(startedAt));

            return transactionTemplate.execute(status -> persistDocumentAndScheduleIndexing(documento, pages.size(), chunkDrafts));
        }
        catch (Exception exception) {
            log.error("FiDQuest ingestion failed: fileName={}, sizeBytes={}, elapsedMs={}, cause={}",
                    file.getOriginalFilename(), file.getSize(), elapsedMillis(startedAt), exception.getMessage(), exception);
            throw new IllegalStateException("No se pudo procesar el PDF: " + exception.getMessage(), exception);
        }
    }

    protected FidquestDocumentoIngestaResponse persistDocumentAndScheduleIndexing(DocumentoFidquest documento,
                                                                                  int numeroPaginas,
                                                                                  List<FidquestPdfChunkDraft> chunkDrafts) {
        long startedAt = System.nanoTime();
        int totalChunkTokens = chunkDrafts.stream().mapToInt(chunk -> chunk.tokensEstimados() != null ? chunk.tokensEstimados() : 0).sum();

        log.info("Persisting FiDQuest document for indexing: title={}, pages={}, chunks={}, totalChunkTokens={}",
            documento.getNombreOriginal(), numeroPaginas, chunkDrafts.size(), totalChunkTokens);

        documento.setNumeroPaginas(numeroPaginas);
        documento.setEstadoProcesamiento(EstadoProcesamientoDocumentoFidquest.LISTO);
        documento.setEstadoIndexacion(EstadoIndexacionFidquest.PENDIENTE);
        documento.setFechaProcesado(LocalDateTime.now());

        DocumentoFidquest persisted = documentoRepository.save(documento);

        List<ChunkFidquest> chunks = new ArrayList<>(chunkDrafts.size());
        for (int index = 0; index < chunkDrafts.size(); index++) {
            FidquestPdfChunkDraft chunkDraft = chunkDrafts.get(index);
            ChunkFidquest chunk = new ChunkFidquest();
            chunk.setDocumento(persisted);
            chunk.setIndiceChunk(index + 1);
            chunk.setPaginaInicio(chunkDraft.paginaInicio());
            chunk.setPaginaFin(chunkDraft.paginaFin());
            chunk.setTexto(chunkDraft.texto());
            chunk.setTokensEstimados(chunkDraft.tokensEstimados());
            chunk.setDificultadEstimada(chunkDraft.dificultadEstimada());
            chunks.add(chunk);
        }

        persisted.getChunks().clear();
        persisted.getChunks().addAll(chunks);
        documentoRepository.save(persisted);
        eventPublisher.publishEvent(new FidquestDocumentIndexRequestedEvent(persisted.getId()));

        log.info("FiDQuest document persisted and indexing scheduled: documentId={}, chunks={}, elapsedMs={}",
            persisted.getId(), persisted.getChunks().size(), elapsedMillis(startedAt));

        return new FidquestDocumentoIngestaResponse(
                persisted.getId(),
                persisted.getNombreOriginal(),
                persisted.getNumeroPaginas(),
                persisted.getChunks().size(),
                persisted.getEstadoProcesamiento(),
                persisted.getEstadoIndexacion(),
                false);
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("El archivo PDF es obligatorio");
        }
        String originalFilename = file.getOriginalFilename();
        if (!StringUtils.hasText(originalFilename) || !originalFilename.toLowerCase().endsWith(".pdf")) {
            throw new IllegalArgumentException("Solo se admiten archivos PDF");
        }
    }

    private byte[] readBytes(MultipartFile file) {
        try {
            return file.getBytes();
        }
        catch (IOException exception) {
            throw new IllegalStateException("No se pudo leer el archivo PDF", exception);
        }
    }

    private Path storeFile(byte[] fileBytes, String originalFilename) {
        try {
            Path storageDirectory = Paths.get(properties.getStorageDirectory());
            Files.createDirectories(storageDirectory);
            String storedFilename = java.util.UUID.randomUUID() + "_" + safeOriginalName(originalFilename);
            Path storedPath = storageDirectory.resolve(storedFilename);
            Files.write(storedPath, fileBytes);
            return storedPath;
        }
        catch (IOException exception) {
            throw new IllegalStateException("No se pudo almacenar el PDF", exception);
        }
    }

    public List<FidquestPdfPageDraft> extractPdfPages(byte[] fileBytes) {
        try (PDDocument document = Loader.loadPDF(fileBytes)) {
            PDFTextStripper textStripper = new PDFTextStripper();
            List<FidquestPdfPageDraft> pages = new ArrayList<>();
            int totalPages = document.getNumberOfPages();
            for (int page = 1; page <= totalPages; page++) {
                textStripper.setStartPage(page);
                textStripper.setEndPage(page);
                pages.add(new FidquestPdfPageDraft(page, cleanExtractedPageText(textStripper.getText(document))));
            }
            return pages;
        }
        catch (IOException exception) {
            throw new IllegalStateException("No se pudo extraer texto del PDF", exception);
        }
    }

    private String sha256(byte[] bytes) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(bytes));
        }
        catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("No se pudo calcular el hash del PDF", exception);
        }
    }

    private String safeOriginalName(String originalFilename) {
        if (!StringUtils.hasText(originalFilename)) {
            return "documento.pdf";
        }
        return originalFilename.replaceAll("[^a-zA-Z0-9._-]", "_");
    }

    private String cleanExtractedPageText(String text) {
        if (!StringUtils.hasText(text)) {
            return "";
        }

        List<String> cleanedLines = new ArrayList<>();
        String previous = null;
        for (String line : text.replace("\r", "\n").split("\\n")) {
            String trimmed = line.trim();
            if (!StringUtils.hasText(trimmed) || trimmed.equals(previous)) {
                continue;
            }
            if (trimmed.matches("(?i)^page\\s+\\d+(\\s*/\\s*\\d+)?$") || trimmed.matches("^\\d+$")) {
                continue;
            }
            cleanedLines.add(trimmed);
            previous = trimmed;
        }

        return String.join(" ", cleanedLines).replaceAll("\\s+", " ").trim();
    }

    private long elapsedMillis(long startedAt) {
        return (System.nanoTime() - startedAt) / 1_000_000L;
    }
}