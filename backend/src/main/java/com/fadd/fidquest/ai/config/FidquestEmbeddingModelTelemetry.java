package com.fadd.fidquest.ai.config;

import com.fadd.fidquest.service.FidquestOperationalMetricsService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.embedding.EmbeddingModel;
import java.lang.reflect.Array;
import java.lang.reflect.InvocationHandler;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

final class FidquestEmbeddingModelTelemetry {

    private static final Logger log = LoggerFactory.getLogger(FidquestEmbeddingModelTelemetry.class);

    private FidquestEmbeddingModelTelemetry() {
    }

    static EmbeddingModel decorate(EmbeddingModel delegate, FidquestOperationalMetricsService metricsService) {
        Objects.requireNonNull(delegate, "delegate no puede ser null");
        InvocationHandler handler = new TelemetryInvocationHandler(delegate, metricsService);
        return (EmbeddingModel) Proxy.newProxyInstance(
                delegate.getClass().getClassLoader(),
                new Class<?>[] { EmbeddingModel.class },
                handler);
    }

    private static final class TelemetryInvocationHandler implements InvocationHandler {

        private final EmbeddingModel delegate;
        private final FidquestOperationalMetricsService metricsService;

        private TelemetryInvocationHandler(EmbeddingModel delegate, FidquestOperationalMetricsService metricsService) {
            this.delegate = delegate;
            this.metricsService = metricsService;
        }

        @Override
        public Object invoke(Object proxy, Method method, Object[] args) throws Throwable {
            if (method.getDeclaringClass() == Object.class) {
                return method.invoke(delegate, args);
            }

            long startedAt = System.nanoTime();
            EmbeddingTelemetryStats stats = EmbeddingTelemetryStats.from(args);
            boolean telemetryRelevant = isTelemetryRelevant(method.getName(), stats);

            if (telemetryRelevant) {
                log.info("FiDQuest embedding call started: operation={}, inputCount={}, textChars={}, argTypes={}",
                        method.getName(), stats.inputCount(), stats.textChars(), stats.argTypes());
            }

            try {
                Object result = method.invoke(delegate, args);
                if (telemetryRelevant) {
                    long elapsedNanos = System.nanoTime() - startedAt;
                    log.info("FiDQuest embedding call finished: operation={}, inputCount={}, textChars={}, elapsedMs={}",
                            method.getName(), stats.inputCount(), stats.textChars(), elapsedNanos / 1_000_000L);
                    if (metricsService != null) {
                        metricsService.recordEmbeddingSuccess(method.getName(), stats.inputCount(), elapsedNanos);
                    }
                }
                return result;
            }
            catch (InvocationTargetException exception) {
                Throwable cause = exception.getTargetException();
                if (cause == null) {
                    cause = exception;
                }
                if (telemetryRelevant) {
                    long elapsedNanos = System.nanoTime() - startedAt;
                    log.error("FiDQuest embedding call failed: operation={}, inputCount={}, textChars={}, elapsedMs={}, cause={}",
                            method.getName(), stats.inputCount(), stats.textChars(), elapsedNanos / 1_000_000L,
                            cause.getMessage(), cause);
                    if (metricsService != null) {
                        metricsService.recordEmbeddingFailure(method.getName(), stats.inputCount(), elapsedNanos);
                    }
                }
                throw cause;
            }
        }

        private boolean isTelemetryRelevant(String methodName, EmbeddingTelemetryStats stats) {
            return methodName != null && (methodName.toLowerCase().contains("embed") || methodName.equals("call")
                    || stats.inputCount() > 0 || stats.textChars() > 0);
        }
    }

    private record EmbeddingTelemetryStats(int inputCount, int textChars, List<String> argTypes) {

        private static EmbeddingTelemetryStats from(Object[] args) {
            MutableEmbeddingTelemetryStats stats = new MutableEmbeddingTelemetryStats();
            if (args != null) {
                for (Object arg : args) {
                    stats.collect(arg, 0);
                }
            }
            return new EmbeddingTelemetryStats(stats.inputCount, stats.textChars, List.copyOf(stats.argTypes));
        }
    }

    private static final class MutableEmbeddingTelemetryStats {

        private int inputCount;
        private int textChars;
        private final List<String> argTypes = new ArrayList<>();

        private void collect(Object value, int depth) {
            if (value == null || depth > 3) {
                return;
            }

            if (value instanceof CharSequence sequence) {
                inputCount++;
                textChars += sequence.length();
                return;
            }

            if (value instanceof Collection<?> collection) {
                argTypes.add(value.getClass().getSimpleName());
                for (Object element : collection) {
                    collect(element, depth + 1);
                }
                return;
            }

            if (value.getClass().isArray()) {
                argTypes.add(value.getClass().getComponentType().getSimpleName() + "[]");
                int length = Array.getLength(value);
                for (int index = 0; index < Math.min(length, 20); index++) {
                    collect(Array.get(value, index), depth + 1);
                }
                return;
            }

            Optional<Object> nested = extractNestedValue(value);
            if (nested.isPresent()) {
                collect(nested.get(), depth + 1);
                return;
            }

            argTypes.add(value.getClass().getSimpleName());
        }

        private Optional<Object> extractNestedValue(Object value) {
            for (String accessor : List.of("getTexts", "texts", "getInput", "input", "getContent", "content",
                    "getInstructions", "instructions", "getText", "text", "getDocuments", "documents")) {
                try {
                    Method method = value.getClass().getMethod(accessor);
                    if (method.getParameterCount() == 0) {
                        return Optional.ofNullable(method.invoke(value));
                    }
                }
                catch (ReflectiveOperationException ignored) {
                    // The request object does not expose this accessor; keep probing.
                }
            }
            return Optional.empty();
        }
    }
}