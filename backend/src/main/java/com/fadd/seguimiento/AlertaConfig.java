package com.fadd.seguimiento;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

/**
 * Umbrales de la alerta temprana de abandono. Una fila por institución; si no
 * existe se usan los valores por defecto de esta clase.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "alerta_config")
public class AlertaConfig {

    @TenantId
    @Column(name = "tenant_id", nullable = false, updatable = false, length = 64)
    private String tenantId;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Por debajo de este % de asistencia: aviso. */
    @Column(name = "asistencia_aviso", nullable = false)
    private double asistenciaAviso = 80;

    /** Por debajo de este % de asistencia: riesgo alto. */
    @Column(name = "asistencia_critica", nullable = false)
    private double asistenciaCritica = 65;

    /** Clases registradas necesarias para valorar la asistencia (evita falsos positivos al empezar). */
    @Column(name = "min_clases", nullable = false)
    private int minClases = 3;

    /** Tareas vencidas sin entregar a partir de las cuales se avisa. */
    @Column(name = "vencidas_aviso", nullable = false)
    private int vencidasAviso = 1;

    /** Tareas vencidas sin entregar que suponen riesgo alto. */
    @Column(name = "vencidas_critico", nullable = false)
    private int vencidasCritico = 3;

    /** Nota media (sobre 10) por debajo de la cual se avisa. */
    @Column(name = "nota_aprobado", nullable = false)
    private double notaAprobado = 5;

    /** Bajada de la nota reciente respecto a la anterior que se considera relevante. */
    @Column(name = "caida_nota", nullable = false)
    private double caidaNota = 1.5;

    /** Días sin actividad a partir de los cuales se avisa. */
    @Column(name = "dias_inactividad_aviso", nullable = false)
    private int diasInactividadAviso = 10;

    /** Días sin actividad que suponen riesgo alto. */
    @Column(name = "dias_inactividad_critico", nullable = false)
    private int diasInactividadCritico = 21;

    /** Envío del resumen semanal al profesorado. */
    @Column(name = "aviso_semanal", nullable = false)
    private boolean avisoSemanal = true;
}
