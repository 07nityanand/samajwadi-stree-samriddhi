package org.samriddhi.common;

import java.time.LocalDate;
import java.time.ZoneId;

public final class Time {
    public static final ZoneId IST = ZoneId.of("Asia/Kolkata");

    public static LocalDate today() {
        return LocalDate.now(IST);
    }

    private Time() {
    }
}
