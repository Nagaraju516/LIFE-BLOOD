package org.lifeblood.common;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/languages")
public class LanguageController {

    private final JdbcTemplate jdbc;

    public LanguageController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listLanguages() {
        return ResponseEntity.ok(jdbc.queryForList(
                "SELECT code, english_name, native_name, direction, speech_bcp47, font_family, is_active FROM languages WHERE is_active = TRUE ORDER BY sort_order ASC"));
    }

    @GetMapping("/overrides/{code}")
    public ResponseEntity<List<Map<String, Object>>> overrides(@PathVariable String code) {
        return ResponseEntity.ok(jdbc.queryForList(
                "SELECT translation_key, translation_value FROM translation_overrides WHERE language_code = ?", code));
    }

    @PostMapping("/overrides")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Map<String, String>> saveOverride(@RequestBody Map<String, String> body) {
        String lang = body.get("languageCode");
        String key = body.get("translationKey");
        String val = PrivacyMaskUtils.sanitizeText(body.get("translationValue"));
        int updated = jdbc.update(
                "UPDATE translation_overrides SET translation_value = ?, updated_at = CURRENT_TIMESTAMP WHERE language_code = ? AND translation_key = ?",
                val, lang, key);
        if (updated == 0) {
            jdbc.update(
                    "INSERT INTO translation_overrides (language_code, translation_key, translation_value) VALUES (?, ?, ?)",
                    lang, key, val);
        }
        return ResponseEntity.ok(Map.of("status", "saved", "languageCode", lang, "translationKey", key));
    }
}
