package com.fadd.seguimiento;

import com.fadd.models.Asignatura;
import com.fadd.models.Persona;
import com.fadd.repository.AsignaturaRepository;
import com.fadd.service.NotificacionService;
import com.fadd.seguimiento.RiesgoCalculator.Nivel;
import com.fadd.seguimiento.SeguimientoService.RiesgoAlumnoDTO;
import com.fadd.tenant.InstitucionService;
import com.fadd.tenant.TenantContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Envía cada semana a cada docente una notificación con los alumnos en riesgo
 * de sus asignaturas. Recorre todas las instituciones activas; cada una se
 * procesa en su propia transacción, abierta ya con su tenant.
 */
@Configuration
@EnableScheduling
public class AvisoSemanalSeguimiento {

    private static final Logger log = LoggerFactory.getLogger(AvisoSemanalSeguimiento.class);

    private final InstitucionService institucionService;
    private final AsignaturaRepository asignaturaRepository;
    private final SeguimientoService seguimientoService;
    private final NotificacionService notificacionService;
    private final TransactionTemplate tx;

    public AvisoSemanalSeguimiento(InstitucionService institucionService, AsignaturaRepository asignaturaRepository,
                                   SeguimientoService seguimientoService, NotificacionService notificacionService,
                                   PlatformTransactionManager transactionManager) {
        this.institucionService = institucionService;
        this.asignaturaRepository = asignaturaRepository;
        this.seguimientoService = seguimientoService;
        this.notificacionService = notificacionService;
        this.tx = new TransactionTemplate(transactionManager);
    }

    /** Lunes a las 8:00 (configurable con SEGUIMIENTO_AVISO_CRON). */
    @Scheduled(cron = "${seguimiento.aviso-semanal.cron:0 0 8 * * MON}")
    public void enviarATodasLasInstituciones() {
        institucionService.findAll().stream().filter(i -> i.isActiva()).forEach(i -> {
            try {
                int enviados = enviar(i.getCodigo());
                log.info("Aviso semanal de seguimiento: institución={}, notificaciones={}", i.getCodigo(), enviados);
            } catch (Exception e) {
                log.error("Aviso semanal de seguimiento fallido en la institución {}", i.getCodigo(), e);
            }
        });
    }

    /** Envía el aviso de una institución. Devuelve cuántas notificaciones se crearon. */
    public int enviar(String tenant) {
        Integer enviados = TenantContext.callAs(tenant, () -> tx.execute(status -> {
            AlertaConfig config = seguimientoService.getConfig();
            if (!config.isAvisoSemanal()) return 0;
            Map<String, LocalDateTime> accesos = seguimientoService.ultimoAccesoPorUsuario();

            // Recuento por docente a partir de una sola evaluación de cada asignatura
            Map<Long, Persona> docentes = new HashMap<>();
            Map<Long, int[]> conteo = new LinkedHashMap<>();
            for (Asignatura a : asignaturaRepository.findAll()) {
                if (a.getProfesores().isEmpty()) continue;
                List<RiesgoAlumnoDTO> alumnos = seguimientoService.evaluarAsignatura(a, config, accesos);
                int alto = (int) alumnos.stream().filter(r -> r.nivel() == Nivel.ALTO).count();
                int medio = (int) alumnos.stream().filter(r -> r.nivel() == Nivel.MEDIO).count();
                for (Persona p : a.getProfesores()) {
                    docentes.put(p.getId(), p);
                    int[] c = conteo.computeIfAbsent(p.getId(), k -> new int[2]);
                    c[0] += alto;
                    c[1] += medio;
                }
            }

            int n = 0;
            for (Map.Entry<Long, int[]> e : conteo.entrySet()) {
                int alto = e.getValue()[0], medio = e.getValue()[1];
                if (alto + medio == 0) continue;
                notificacionService.crearNotificacion(docentes.get(e.getKey()),
                        "Seguimiento semanal: " + (alto + medio) + " alumnos necesitan atención",
                        alto + " en riesgo alto y " + medio + " en riesgo medio en tus asignaturas. Revisa los motivos y contacta con ellos.",
                        "INFO", "/seguimiento");
                n++;
            }
            return n;
        }));
        return enviados == null ? 0 : enviados;
    }
}
