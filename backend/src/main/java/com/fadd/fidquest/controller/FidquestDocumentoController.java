package com.fadd.fidquest.controller;

import com.fadd.fidquest.ai.dto.FidquestDocumentoIngestaResponse;
import com.fadd.fidquest.ai.service.FidquestDocumentIndexingService;
import com.fadd.fidquest.ai.service.FidquestDocumentIngestionService;
import com.fadd.fidquest.dto.FidquestDocumentoStatusView;
import com.fadd.fidquest.service.FidquestDocumentoQueryService;
import com.fadd.fidquest.enums.DificultadFidquest;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/fidquest/documentos")
public class FidquestDocumentoController {

    private final FidquestDocumentIngestionService documentIngestionService;
    private final FidquestDocumentIndexingService documentIndexingService;
    private final FidquestDocumentoQueryService documentoQueryService;

    public FidquestDocumentoController(FidquestDocumentIngestionService documentIngestionService,
                                       FidquestDocumentIndexingService documentIndexingService,
                                       FidquestDocumentoQueryService documentoQueryService) {
        this.documentIngestionService = documentIngestionService;
        this.documentIndexingService = documentIndexingService;
        this.documentoQueryService = documentoQueryService;
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    @PostMapping(value = "/pdf", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FidquestDocumentoIngestaResponse> subirPdf(@RequestParam("file") MultipartFile file,
                                                                     @RequestParam("asignaturaId") Long asignaturaId,
                                                                     @RequestParam("dificultadEstimada") DificultadFidquest dificultadEstimada,
                                                                     @RequestParam(value = "titulo", required = false) String titulo,
                                                                     Authentication auth) {
        FidquestDocumentoIngestaResponse response = documentIngestionService.ingestPdf(
                file, auth.getName(), asignaturaId, titulo, dificultadEstimada);
        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    @PostMapping("/{documentoId}/reindexar")
    public ResponseEntity<Void> reindexar(@PathVariable Long documentoId) {
        documentIndexingService.requestReindex(documentoId);
        return ResponseEntity.accepted().build();
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR','ESTUDIANTE')")
    @GetMapping("/{documentoId}")
    public ResponseEntity<FidquestDocumentoStatusView> estado(@PathVariable Long documentoId) {
        return ResponseEntity.ok(documentoQueryService.getStatus(documentoId));
    }
}