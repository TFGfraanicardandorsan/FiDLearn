package com.fadd.seguimiento;

import com.fadd.tenant.TenantContext;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/seguimiento")
@PreAuthorize("hasAnyRole('PROFESOR', 'ADMIN')")
public class SeguimientoController {

    private final SeguimientoService service;
    private final AvisoSemanalSeguimiento avisoSemanal;

    public SeguimientoController(SeguimientoService service, AvisoSemanalSeguimiento avisoSemanal) {
        this.service = service;
        this.avisoSemanal = avisoSemanal;
    }

    /** Alumnos en riesgo e indicadores de las asignaturas del usuario (todas para administración). */
    @GetMapping("/resumen")
    public ResponseEntity<SeguimientoService.ResumenDTO> resumen(Authentication auth) {
        return ResponseEntity.ok(service.resumen(auth.getName()));
    }

    /** Riesgo de cada estudiante de una asignatura. */
    @GetMapping("/asignaturas/{asignaturaId}")
    public ResponseEntity<List<SeguimientoService.RiesgoAlumnoDTO>> asignatura(@PathVariable Long asignaturaId,
                                                                             Authentication auth) {
        return ResponseEntity.ok(service.porAsignatura(asignaturaId, auth.getName()));
    }

    /** Indicadores por asignatura en CSV para Excel (memorias de calidad, juntas de evaluación). */
    @GetMapping(value = "/indicadores.csv", produces = "text/csv")
    public ResponseEntity<byte[]> indicadoresCsv(Authentication auth) {
        byte[] body = service.indicadoresCsv(auth.getName()).getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"indicadores-" + LocalDate.now() + ".csv\"")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(body);
    }

    @GetMapping("/config")
    public ResponseEntity<AlertaConfig> config() {
        return ResponseEntity.ok(service.getConfig());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/config")
    public ResponseEntity<AlertaConfig> guardarConfig(@RequestBody AlertaConfig config) {
        return ResponseEntity.ok(service.guardarConfig(config));
    }

    /** Lanza ahora el aviso semanal de la institución (para probarlo sin esperar al lunes). */
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/aviso-semanal")
    public ResponseEntity<Map<String, Integer>> avisoSemanal() {
        return ResponseEntity.ok(Map.of("notificaciones", avisoSemanal.enviar(TenantContext.get())));
    }
}
