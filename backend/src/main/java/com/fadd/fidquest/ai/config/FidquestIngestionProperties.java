package com.fadd.fidquest.ai.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "fidquest.ingestion")
public class FidquestIngestionProperties {

    private String storageDirectory = "uploads/fidquest/documentos";
    private int maxChunkTokens = 700;
    private int chunkOverlapTokens = 80;
    private int indexingMaxAttempts = 3;
    private long indexingBackoffMs = 500L;
    private double indexingBackoffMultiplier = 2.0d;

    public String getStorageDirectory() {
        return storageDirectory;
    }

    public void setStorageDirectory(String storageDirectory) {
        this.storageDirectory = storageDirectory;
    }

    public int getMaxChunkTokens() {
        return maxChunkTokens;
    }

    public void setMaxChunkTokens(int maxChunkTokens) {
        this.maxChunkTokens = maxChunkTokens;
    }

    public int getChunkOverlapTokens() {
        return chunkOverlapTokens;
    }

    public void setChunkOverlapTokens(int chunkOverlapTokens) {
        this.chunkOverlapTokens = chunkOverlapTokens;
    }

    public int getIndexingMaxAttempts() {
        return indexingMaxAttempts;
    }

    public void setIndexingMaxAttempts(int indexingMaxAttempts) {
        this.indexingMaxAttempts = indexingMaxAttempts;
    }

    public long getIndexingBackoffMs() {
        return indexingBackoffMs;
    }

    public void setIndexingBackoffMs(long indexingBackoffMs) {
        this.indexingBackoffMs = indexingBackoffMs;
    }

    public double getIndexingBackoffMultiplier() {
        return indexingBackoffMultiplier;
    }

    public void setIndexingBackoffMultiplier(double indexingBackoffMultiplier) {
        this.indexingBackoffMultiplier = indexingBackoffMultiplier;
    }
}