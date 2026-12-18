package org.lifeblood.auth;

import java.util.Set;

public record AuthPrincipal(Long userId, String identifier, String tokenId, Set<String> roles) {}
