package org.samriddhi;

import org.samriddhi.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(AppProperties.class)
public class SamriddhiApplication {
    public static void main(String[] args) {
        SpringApplication.run(SamriddhiApplication.class, args);
    }
}
