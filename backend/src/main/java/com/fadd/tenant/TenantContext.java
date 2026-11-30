package com.fadd.tenant;

import java.util.function.Supplier;

/**
 * Institución (tenant) activa en el hilo actual. La fija {@link TenantFilter}
 * en cada petición HTTP, el interceptor STOMP en cada mensaje WebSocket y
 * {@link TenantTaskDecorator} en las tareas asíncronas.
 */
public final class TenantContext {

    /** Institución a la que pertenecen los datos anteriores a la multi-institución. */
    public static final String DEFAULT_TENANT = "default";

    private static final ThreadLocal<String> CURRENT = new ThreadLocal<>();

    private TenantContext() {
    }

    public static String get() {
        String tenant = CURRENT.get();
        return tenant != null ? tenant : DEFAULT_TENANT;
    }

    public static boolean isSet() {
        return CURRENT.get() != null;
    }

    public static void set(String tenant) {
        CURRENT.set(tenant);
    }

    public static void clear() {
        CURRENT.remove();
    }

    /** Ejecuta {@code action} como si la institución activa fuera {@code tenant}. */
    public static <T> T callAs(String tenant, Supplier<T> action) {
        String previous = CURRENT.get();
        CURRENT.set(tenant);
        try {
            return action.get();
        } finally {
            if (previous == null) CURRENT.remove();
            else CURRENT.set(previous);
        }
    }
}
