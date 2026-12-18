package org.lifeblood.auth;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Date;
import java.util.List;
import java.util.Set;

@Service
public class JwtService {

    private final SecretKey key;
    private final long accessExpirationMs;
    private final long refreshExpirationMs;

    public JwtService(
            @Value("${lifeblood.security.jwt-secret}") String secret,
            @Value("${lifeblood.security.jwt-expiration-ms:3600000}") long accessExpirationMs,
            @Value("${lifeblood.security.jwt-refresh-expiration-ms:604800000}") long refreshExpirationMs) {
        this.key = Keys.hmacShaKeyFor(deriveKeyBytes(secret));
        this.accessExpirationMs = accessExpirationMs;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    private byte[] deriveKeyBytes(String secret) {
        try {
            return MessageDigest.getInstance("SHA-256")
                    .digest(secret.getBytes(StandardCharsets.UTF_8));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }

    public String generateAccessToken(Long userId, String identifier, String tokenId, Set<String> roles) {
        Date now = new Date();
        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("identifier", identifier)
                .claim("tid", tokenId)
                .claim("roles", roles)
                .issuedAt(now)
                .expiration(new Date(now.getTime() + accessExpirationMs))
                .signWith(key)
                .compact();
    }

    public Claims parseAndVerify(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    @SuppressWarnings("unchecked")
    public AuthPrincipal toPrincipal(Claims claims) {
        Long userId = Long.parseLong(claims.getSubject());
        String identifier = claims.get("identifier", String.class);
        String tokenId = claims.get("tid", String.class);
        List<String> roleList = claims.get("roles", List.class);
        return new AuthPrincipal(userId, identifier, tokenId, roleList == null ? Set.of() : Set.copyOf(roleList));
    }

    public long getRefreshExpirationMs() {
        return refreshExpirationMs;
    }
}
