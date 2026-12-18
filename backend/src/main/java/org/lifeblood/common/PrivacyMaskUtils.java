package org.lifeblood.common;

public final class PrivacyMaskUtils {
    private PrivacyMaskUtils() {}

    public static String maskPhone(String phone) {
        if (phone == null || phone.length() < 4) {
            return "****";
        }
        int keep = Math.min(4, phone.length());
        return "*".repeat(phone.length() - keep) + phone.substring(phone.length() - keep);
    }

    public static String maskEmail(String email) {
        if (email == null || !email.contains("@")) {
            return "***";
        }
        String[] parts = email.split("@", 2);
        String local = parts[0];
        String maskedLocal = local.length() <= 2 ? "**" : local.substring(0, 2) + "***";
        return maskedLocal + "@" + parts[1];
    }

    public static String sanitizeText(String input) {
        if (input == null) return null;
        return input.replace("<", "&lt;").replace(">", "&gt;").trim();
    }
}
