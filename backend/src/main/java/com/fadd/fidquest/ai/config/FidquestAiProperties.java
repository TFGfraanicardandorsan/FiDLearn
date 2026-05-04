package com.fadd.fidquest.ai.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "fidquest.ai")
public class FidquestAiProperties {

    private boolean enabled = true;
    private String promptVersion = "v1";
    private int topK = 6;
    private double similarityThreshold = 0.55;
    private int contextChunkLimit = 4;

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public String getPromptVersion() {
        return promptVersion;
    }

    public void setPromptVersion(String promptVersion) {
        this.promptVersion = promptVersion;
    }

    public int getTopK() {
        return topK;
    }

    public void setTopK(int topK) {
        this.topK = topK;
    }

    public double getSimilarityThreshold() {
        return similarityThreshold;
    }

    public void setSimilarityThreshold(double similarityThreshold) {
        this.similarityThreshold = similarityThreshold;
    }

    public int getContextChunkLimit() {
        return contextChunkLimit;
    }

    public void setContextChunkLimit(int contextChunkLimit) {
        this.contextChunkLimit = contextChunkLimit;
    }
}
