package com.fadd.service;

import com.fadd.models.Persona;
import com.fadd.models.Usuarios;
import com.fadd.dto.AuthResponse;
import com.fadd.dto.LoginRequest;
import com.fadd.dto.RegisterRequest;
import com.fadd.repository.PersonaRepository;
import com.fadd.repository.UsuarioRepository;
import com.fadd.security.JwtUtil;
import com.fadd.security.InputSanitizer;
import com.fadd.security.PasswordPolicyValidator;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuthService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final int LOCKOUT_WINDOW_MINUTES = 15;

    private final UsuarioRepository usuarioRepository;
        private final PersonaRepository personaRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final PasswordPolicyValidator passwordPolicyValidator;
    private final AuditService auditService;

        public AuthService(UsuarioRepository usuarioRepository, PersonaRepository personaRepository, PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil, AuthenticationManager authenticationManager,
                       PasswordPolicyValidator passwordPolicyValidator, AuditService auditService) {
        this.usuarioRepository = usuarioRepository;
                this.personaRepository = personaRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.authenticationManager = authenticationManager;
        this.passwordPolicyValidator = passwordPolicyValidator;
        this.auditService = auditService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (usuarioRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("El nombre de usuario ya existe");
        }
        if (request.getEmail() != null && personaRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Ya existe un usuario con el email indicado");
        }

        // Validate password against US security policy
        List<String> pwErrors = passwordPolicyValidator.validate(
                request.getPassword(), request.getUsername());
        if (!pwErrors.isEmpty()) {
            throw new IllegalArgumentException(String.join(". ", pwErrors));
        }

        Persona persona = new Persona();
        persona.setUsername(request.getUsername());
        persona.setPassword(passwordEncoder.encode(request.getPassword()));
        persona.setNombre(InputSanitizer.sanitize(request.getNombre()));
        persona.setApellido(InputSanitizer.sanitize(request.getApellido()));
        persona.setEmail(request.getEmail());
        persona.setTelefono(InputSanitizer.sanitize(request.getTelefono()));
        persona.setEnabled(true);
        persona.setRole(Usuarios.Role.ROLE_ESTUDIANTE);

        Persona saved = personaRepository.save(persona);

        auditService.logSuccess(request.getUsername(), "REGISTER",
                "Nuevo usuario registrado", null);

        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));

        String token = jwtUtil.generateToken((UserDetails) auth.getPrincipal());
                return new AuthResponse(token, request.getUsername(), Usuarios.Role.ROLE_ESTUDIANTE.name(), saved.isEasyReadingMode());
    }

    public AuthResponse login(LoginRequest request) {
        // Check account lockout
        long recentFailures = auditService.countRecentFailedLogins(
                request.getUsername(), LOCKOUT_WINDOW_MINUTES);
        if (recentFailures >= MAX_FAILED_ATTEMPTS) {
            auditService.logFailure(request.getUsername(), "LOGIN",
                    "Cuenta bloqueada temporalmente por exceso de intentos fallidos", null);
            throw new RuntimeException(
                    "Cuenta bloqueada temporalmente. Demasiados intentos fallidos. "
                    + "Inténtelo de nuevo en " + LOCKOUT_WINDOW_MINUTES + " minutos.");
        }

        try {
            Authentication auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));

            UserDetails userDetails = (UserDetails) auth.getPrincipal();
            String token = jwtUtil.generateToken(userDetails);

            String role = userDetails.getAuthorities().stream()
                    .findFirst()
                    .map(Object::toString)
                    .orElse("ROLE_ESTUDIANTE");

            Persona persona = personaRepository.findByUsername(userDetails.getUsername())
                    .orElseThrow(() -> new IllegalStateException("Usuario autenticado no encontrado"));

            auditService.logSuccess(request.getUsername(), "LOGIN", "Login exitoso", null);

            return new AuthResponse(token, userDetails.getUsername(), role, persona.isEasyReadingMode());
        } catch (BadCredentialsException ex) {
            auditService.logFailure(request.getUsername(), "LOGIN",
                    "Credenciales incorrectas (intento " + (recentFailures + 1) + "/" + MAX_FAILED_ATTEMPTS + ")", null);
            throw ex;
        }
    }
}
