package com.fadd.tenant;

import com.fadd.models.Institucion;
import com.fadd.security.SsoProperties;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class InstitucionController {

    private final InstitucionService institucionService;
    private final SsoProperties ssoProperties;

    public InstitucionController(InstitucionService institucionService, SsoProperties ssoProperties) {
        this.institucionService = institucionService;
        this.ssoProperties = ssoProperties;
    }

    /** Público: marca de la institución activa y métodos de acceso disponibles (pantalla de login). */
    @GetMapping("/api/auth/institucion")
    public ResponseEntity<InstitucionPublicaDTO> actual() {
        Institucion i = institucionService.findActiva(TenantContext.get())
                .orElseThrow(() -> new RuntimeException("Institución no encontrada"));
        return ResponseEntity.ok(new InstitucionPublicaDTO(i.getCodigo(), i.getNombre(), i.getNombreCorto(),
                i.getColorPrimario(), i.getLogoUrl(), ssoProperties.enabledProviders()));
    }

    // ===== Operación de la plataforma =====
    // Solo los administradores de la institución operadora ('default') gestionan centros.

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/api/plataforma/instituciones")
    public ResponseEntity<List<Institucion>> listar() {
        requireOperador();
        return ResponseEntity.ok(institucionService.findAll());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/api/plataforma/instituciones")
    public ResponseEntity<Institucion> crear(@RequestBody InstitucionService.NuevaInstitucionRequest req) {
        requireOperador();
        return ResponseEntity.ok(institucionService.crear(req));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/api/plataforma/instituciones/{codigo}")
    public ResponseEntity<Institucion> actualizar(@PathVariable String codigo,
                                                  @RequestBody InstitucionService.NuevaInstitucionRequest req,
                                                  @RequestParam(required = false) Boolean activa) {
        requireOperador();
        return ResponseEntity.ok(institucionService.actualizar(codigo, req, activa));
    }

    private static void requireOperador() {
        if (!TenantContext.DEFAULT_TENANT.equals(TenantContext.get())) {
            throw new AccessDeniedException("Solo el operador de la plataforma gestiona instituciones");
        }
    }

    public record InstitucionPublicaDTO(String codigo, String nombre, String nombreCorto, String colorPrimario,
                                        String logoUrl, List<String> sso) {
    }
}
