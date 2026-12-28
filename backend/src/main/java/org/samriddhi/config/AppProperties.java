package org.samriddhi.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app")
public record AppProperties(List<String> allowedOrigins, int submissionsPer10Minutes,
                            String bootstrapAdminUsername, String bootstrapAdminPassword) {
}
