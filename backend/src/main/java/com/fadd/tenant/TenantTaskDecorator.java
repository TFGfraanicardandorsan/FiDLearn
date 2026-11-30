package com.fadd.tenant;

import org.springframework.core.task.TaskDecorator;

/**
 * Propaga la institución activa a las tareas {@code @Async} (notificaciones,
 * indexación de documentos de FiDQuest…), que se ejecutan en otro hilo.
 */
public class TenantTaskDecorator implements TaskDecorator {

    @Override
    public Runnable decorate(Runnable runnable) {
        String tenant = TenantContext.get();
        return () -> {
            String previous = TenantContext.isSet() ? TenantContext.get() : null;
            TenantContext.set(tenant);
            try {
                runnable.run();
            } finally {
                if (previous == null) TenantContext.clear();
                else TenantContext.set(previous);
            }
        };
    }
}
