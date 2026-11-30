package com.fadd.tenant;

import com.fadd.config.DataSeeder;
import jakarta.persistence.EntityManagerFactory;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.Transaction;
import com.fadd.models.Institucion;
import com.fadd.models.Persona;
import com.fadd.models.Usuarios;
import com.fadd.repository.InstitucionRepository;
import com.fadd.security.InputSanitizer;
import com.fadd.security.PasswordPolicyValidator;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

/**
 * Alta y consulta de instituciones. La resolución por código o dominio se
 * cachea unos segundos porque se consulta en cada petición.
 */
@Service
public class InstitucionService {

    private static final Pattern CODIGO_VALIDO = Pattern.compile("^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$");
    private static final Duration CACHE_TTL = Duration.ofSeconds(30);

    private final InstitucionRepository institucionRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordPolicyValidator passwordPolicyValidator;
    private final SessionFactory sessionFactory;

    private record CacheEntry(Optional<Institucion> value, Instant expires) {}
    private final Map<String, CacheEntry> cache = new ConcurrentHashMap<>();

    public InstitucionService(InstitucionRepository institucionRepository,
                              PasswordEncoder passwordEncoder, PasswordPolicyValidator passwordPolicyValidator,
                              EntityManagerFactory entityManagerFactory) {
        this.institucionRepository = institucionRepository;
        this.passwordEncoder = passwordEncoder;
        this.passwordPolicyValidator = passwordPolicyValidator;
        this.sessionFactory = entityManagerFactory.unwrap(SessionFactory.class);
    }

    /** Institución activa con ese código, si existe. */
    public Optional<Institucion> findActiva(String codigo) {
        if (codigo == null || codigo.isBlank()) return Optional.empty();
        return cached("c:" + codigo, () -> institucionRepository.findById(codigo)).filter(Institucion::isActiva);
    }

    /** Institución activa asociada a un dominio propio (campus.centro.es). */
    public Optional<Institucion> findActivaPorDominio(String host) {
        if (host == null || host.isBlank()) return Optional.empty();
        String dominio = host.toLowerCase(Locale.ROOT).replaceFirst(":\\d+$", "");
        return cached("d:" + dominio, () -> institucionRepository.findByDominioIgnoreCase(dominio)).filter(Institucion::isActiva);
    }

    @Transactional(readOnly = true)
    public List<Institucion> findAll() {
        return institucionRepository.findAll();
    }

    /**
     * Da de alta una institución con su primer administrador y el catálogo de
     * logros. Los datos del nuevo centro se guardan en una sesión de Hibernate
     * abierta explícitamente con su tenant: la sesión de la petición pertenece
     * al operador de la plataforma y no puede escribir en otra institución.
     */
    public Institucion crear(NuevaInstitucionRequest req) {
        String codigo = req.codigo() == null ? "" : req.codigo().trim().toLowerCase(Locale.ROOT);
        if (!CODIGO_VALIDO.matcher(codigo).matches()) {
            throw new IllegalArgumentException("formato invalido: el código debe tener 3-64 caracteres (minúsculas, números y guiones)");
        }
        if (institucionRepository.existsById(codigo)) {
            throw new IllegalArgumentException("La institución ya existe: " + codigo);
        }
        if (isBlank(req.nombre()) || isBlank(req.adminUsername()) || isBlank(req.adminEmail())) {
            throw new IllegalArgumentException("campos obligatorios: nombre de la institución, usuario y email del administrador");
        }
        List<String> pwErrors = passwordPolicyValidator.validate(req.adminPassword(), req.adminUsername());
        if (!pwErrors.isEmpty()) {
            throw new IllegalArgumentException(String.join(". ", pwErrors));
        }

        Institucion inst = new Institucion();
        inst.setCodigo(codigo);
        inst.setNombre(InputSanitizer.sanitize(req.nombre()));
        inst.setNombreCorto(InputSanitizer.sanitize(req.nombreCorto()));
        inst.setColorPrimario(req.colorPrimario());
        inst.setLogoUrl(InputSanitizer.sanitizeUrl(req.logoUrl()));
        inst.setDominio(req.dominio() == null || req.dominio().isBlank() ? null : req.dominio().trim().toLowerCase(Locale.ROOT));
        Institucion saved = institucionRepository.save(inst);

        try (Session session = sessionFactory.withOptions().tenantIdentifier((Object) codigo).openSession()) {
            Transaction tx = session.beginTransaction();
            try {
                Persona admin = new Persona();
                admin.setUsername(req.adminUsername().trim());
                admin.setPassword(passwordEncoder.encode(req.adminPassword()));
                admin.setNombre(InputSanitizer.sanitize(req.adminNombre()));
                admin.setApellido(InputSanitizer.sanitize(req.adminApellido()));
                admin.setEmail(req.adminEmail());
                admin.setEnabled(true);
                admin.setRole(Usuarios.Role.ROLE_ADMIN);
                session.persist(admin);
                DataSeeder.catalogoLogros().forEach(session::persist);
                tx.commit();
            } catch (RuntimeException e) {
                tx.rollback();
                institucionRepository.deleteById(codigo); // no dejamos una institución sin administrador
                throw e;
            }
        }
        cache.clear();
        return saved;
    }

    @Transactional
    public Institucion actualizar(String codigo, NuevaInstitucionRequest req, Boolean activa) {
        Institucion inst = institucionRepository.findById(codigo)
                .orElseThrow(() -> new RuntimeException("Institución no encontrada"));
        if (req.nombre() != null) inst.setNombre(InputSanitizer.sanitize(req.nombre()));
        if (req.nombreCorto() != null) inst.setNombreCorto(InputSanitizer.sanitize(req.nombreCorto()));
        if (req.colorPrimario() != null) inst.setColorPrimario(req.colorPrimario());
        if (req.logoUrl() != null) inst.setLogoUrl(InputSanitizer.sanitizeUrl(req.logoUrl()));
        if (req.dominio() != null) inst.setDominio(req.dominio().isBlank() ? null : req.dominio().trim().toLowerCase(Locale.ROOT));
        if (activa != null && !TenantContext.DEFAULT_TENANT.equals(codigo)) inst.setActiva(activa);
        cache.clear();
        return institucionRepository.save(inst);
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private Optional<Institucion> cached(String key, java.util.function.Supplier<Optional<Institucion>> loader) {
        CacheEntry entry = cache.get(key);
        if (entry != null && entry.expires().isAfter(Instant.now())) return entry.value();
        Optional<Institucion> value = loader.get();
        cache.put(key, new CacheEntry(value, Instant.now().plus(CACHE_TTL)));
        return value;
    }

    public record NuevaInstitucionRequest(
            String codigo, String nombre, String nombreCorto, String colorPrimario, String logoUrl, String dominio,
            String adminUsername, String adminPassword, String adminNombre, String adminApellido, String adminEmail) {
    }
}
