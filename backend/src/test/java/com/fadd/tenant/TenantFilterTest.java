package com.fadd.tenant;

import com.fadd.models.Institucion;
import com.fadd.security.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class TenantFilterTest {

    private JwtUtil jwtUtil;
    private InstitucionService institucionService;
    private TenantFilter filter;
    private final AtomicReference<String> seenTenant = new AtomicReference<>();
    private final FilterChain chain = (req, res) -> seenTenant.set(TenantContext.get());

    @BeforeEach
    void setUp() {
        jwtUtil = mock(JwtUtil.class);
        institucionService = mock(InstitucionService.class);
        filter = new TenantFilter(jwtUtil, institucionService);
        when(institucionService.findActiva(anyString())).thenAnswer(inv -> {
            String codigo = inv.getArgument(0);
            if (codigo.equals("desactivada")) return Optional.empty();
            Institucion i = new Institucion();
            i.setCodigo(codigo);
            return Optional.of(i);
        });
        when(institucionService.findActivaPorDominio(anyString())).thenReturn(Optional.empty());
    }

    @AfterEach
    void tearDown() {
        TenantContext.clear();
    }

    @Test
    void sinNadaUsaLaInstitucionPorDefecto() throws Exception {
        filter.doFilter(new MockHttpServletRequest(), new MockHttpServletResponse(), chain);
        assertEquals(TenantContext.DEFAULT_TENANT, seenTenant.get());
        assertFalse(TenantContext.isSet(), "el contexto se limpia al terminar la petición");
    }

    @Test
    void laCabeceraEligeInstitucionAntesDelLogin() throws Exception {
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.addHeader(TenantFilter.HEADER, "uni-a");
        filter.doFilter(req, new MockHttpServletResponse(), chain);
        assertEquals("uni-a", seenTenant.get());
    }

    @Test
    void elTokenMandaSobreLaCookie() throws Exception {
        when(jwtUtil.extractTenant("tok")).thenReturn("uni-a");
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.addHeader("Authorization", "Bearer tok");
        req.setCookies(new Cookie(TenantFilter.COOKIE, "uni-b"));
        filter.doFilter(req, new MockHttpServletResponse(), chain);
        assertEquals("uni-a", seenTenant.get());
    }

    @Test
    void tokenDeUnaInstitucionYCabeceraDeOtraSeRechaza() throws Exception {
        when(jwtUtil.extractTenant("tok")).thenReturn("uni-a");
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.addHeader("Authorization", "Bearer tok");
        req.addHeader(TenantFilter.HEADER, "uni-b");
        MockHttpServletResponse res = new MockHttpServletResponse();
        filter.doFilter(req, res, chain);
        assertEquals(401, res.getStatus());
        assertNull(seenTenant.get(), "la petición no llega al controlador");
    }

    @Test
    void tokensAntiguosSinClaimPertenecenADefault() throws Exception {
        when(jwtUtil.extractTenant("legacy")).thenReturn(null);
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.addHeader("Authorization", "Bearer legacy");
        filter.doFilter(req, new MockHttpServletResponse(), chain);
        assertEquals(TenantContext.DEFAULT_TENANT, seenTenant.get());
    }

    @Test
    void institucionDesactivadaDevuelve404() throws Exception {
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.addHeader(TenantFilter.HEADER, "desactivada");
        MockHttpServletResponse res = new MockHttpServletResponse();
        filter.doFilter(req, res, chain);
        assertEquals(404, res.getStatus());
        assertNull(seenTenant.get());
    }

    @Test
    void lasTareasAsincronasHeredanLaInstitucion() throws Exception {
        AtomicReference<String> inTask = new AtomicReference<>();
        Runnable decorated = TenantContext.callAs("uni-a",
                () -> new TenantTaskDecorator().decorate(() -> inTask.set(TenantContext.get())));
        Thread t = new Thread(decorated);
        t.start();
        t.join();
        assertEquals("uni-a", inTask.get());
    }
}
