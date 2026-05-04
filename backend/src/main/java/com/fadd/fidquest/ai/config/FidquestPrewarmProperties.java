package com.fadd.fidquest.ai.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "fidquest.prewarm")
public class FidquestPrewarmProperties {

    private boolean enabled = true;
    private int maxQuestionnairesPerDocument = 5;

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public int getMaxQuestionnairesPerDocument() {
        return maxQuestionnairesPerDocument;
    }

    public void setMaxQuestionnairesPerDocument(int maxQuestionnairesPerDocument) {
        this.maxQuestionnairesPerDocument = maxQuestionnairesPerDocument;
    }
}