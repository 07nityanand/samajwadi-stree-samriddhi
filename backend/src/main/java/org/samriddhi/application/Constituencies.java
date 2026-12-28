package org.samriddhi.application;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

/** The 403 assembly constituencies offered by the public form, with their districts. */
@Component
public class Constituencies {
    public record Constituency(int number, String hindi, String english, String district) {
        /** Exactly the value the form's combo box submits. */
        public String formValue() {
            return number + ". " + hindi;
        }
    }

    private final Map<String, Constituency> byFormValue = new LinkedHashMap<>();

    public Constituencies() throws IOException {
        var resource = new ClassPathResource("data/constituencies.tsv");
        try (var reader = new BufferedReader(new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))) {
            reader.lines().map(line -> line.split("\t"))
                    .map(p -> new Constituency(Integer.parseInt(p[0]), p[1], p[2], p[3]))
                    .forEach(c -> byFormValue.put(c.formValue(), c));
        }
    }

    public Constituency find(String formValue) {
        return byFormValue.get(formValue);
    }

    public List<Constituency> all() {
        return List.copyOf(byFormValue.values());
    }
}
