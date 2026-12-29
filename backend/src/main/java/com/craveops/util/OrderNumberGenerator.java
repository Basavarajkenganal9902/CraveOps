package com.craveops.util;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public final class OrderNumberGenerator {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyMMdd");

    private OrderNumberGenerator() {
    }

    public static String generate() {
        String datePart = LocalDate.now().format(DATE_FMT);
        StringBuilder code = new StringBuilder(5);
        for (int i = 0; i < 5; i++) {
            code.append(CHARS.charAt(RANDOM.nextInt(CHARS.length())));
        }
        return "CRV-" + datePart + "-" + code;
    }

    public static String slugify(String input) {
        if (input == null || input.isBlank()) {
            return "restaurant";
        }
        String normalized = input.toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        return normalized.isEmpty() ? "restaurant" : normalized;
    }
}
