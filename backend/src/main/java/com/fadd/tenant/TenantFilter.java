package com.fadd.tenant;

import com.fadd.security.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Optional;

/**
 * Decide la institución de cada petición, en este orden:
 * <ol>
 *   <li>Claim {@code tenant} del JWT (si hay sesión: es la fuente de verdad).</li>
 *   <li>Cabecera {@code X-Tenant} (la envía el frontend antes de iniciar sesión).</li>
 *   <li>Cookie {@code fidlearn_tenant} (vuelta del proveedor SSO).</li>
 *   <li>Dominio propio de la institución (campus.centro.es).</li>
 *   <li>Institución por defecto.</li>
 * </ol>
 * Si la petición trae un token de una institución y pide otra, se rechaza.
 */
public class TenantFilter extends OncePerRequestFilter {

    public static final String HEADER = "X-Tenant";
    public static final String COOKIE = "fidlearn_tenant";

    private final JwtUtil jwtUtil;
    private final InstitucionService institucionService;

    public TenantFilter(JwtUtil jwtUtil, InstitucionService institucionService) {
        this.jwtUtil = jwtUtil;
        this.institucionService = institucionService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        try {
            String requested = trimToNull(request.getHeader(HEADER));
            String fromToken = tenantFromToken(request);

            if (fromToken != null && requested != null && !fromToken.equals(requested)) {
                reject(response, HttpServletResponse.SC_UNAUTHORIZED, "La sesión pertenece a otra institución");
                return;
            }

            String tenant = fromToken != null ? fromToken
                    : requested != null ? requested
                    : Optional.ofNullable(cookie(request, COOKIE))
                        .or(() -> institucionService.findActivaPorDominio(request.getServerName()).map(i -> i.getCodigo()))
                        .orElse(TenantContext.DEFAULT_TENANT);

            if (institucionService.findActiva(tenant).isEmpty()) {
                reject(response, HttpServletResponse.SC_NOT_FOUND, "Institución no encontrada o desactivada");
                return;
            }

            TenantContext.set(tenant);
            chain.doFilter(request, response);
        } finally {
            TenantContext.clear();
        }
    }

    /** Tenant del JWT; los tokens anteriores a la multi-institución pertenecen a 'default'. */
    private String tenantFromToken(HttpServletRequest request) {
        String auth = request.getHeader("Authorization");
        if (auth == null || !auth.startsWith("Bearer ")) return null;
        try {
            String tenant = jwtUtil.extractTenant(auth.substring(7));
            return tenant != null ? tenant : TenantContext.DEFAULT_TENANT;
        } catch (Exception e) {
            return null; // token inválido: lo rechazará JwtAuthenticationFilter
        }
    }

    private static String cookie(HttpServletRequest request, String name) {
        if (request.getCookies() == null) return null;
        for (Cookie c : request.getCookies()) {
            if (name.equals(c.getName())) return trimToNull(c.getValue());
        }
        return null;
    }

    private static String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static void reject(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write("{\"status\":" + status + ",\"message\":\"" + message + "\"}");
    }
}
