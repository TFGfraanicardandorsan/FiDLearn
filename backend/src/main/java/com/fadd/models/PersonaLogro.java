package com.fadd.models;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "persona_logro", uniqueConstraints = @UniqueConstraint(columnNames = {"persona_id", "logro_id"}))
public class PersonaLogro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "persona_id", nullable = false)
    private Persona persona;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "logro_id", nullable = false)
    private Logro logro;

    @NotNull
    @Column(name = "obtenido_at", nullable = false)
    private LocalDateTime obtenidoAt;

    public PersonaLogro(Persona persona, Logro logro) {
        this.persona = persona;
        this.logro = logro;
        this.obtenidoAt = LocalDateTime.now();
    }

    public PersonaLogro(Persona persona, Logro logro, LocalDateTime when) {
        this.persona = persona;
        this.logro = logro;
        this.obtenidoAt = when;
    }
}
