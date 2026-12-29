package com.craveops.security;

import com.craveops.entity.Role;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private final JwtService jwtService = new JwtService(
            "TestSecretKeyForCraveOpsJwtUnitTestingMustBeLongEnough12345!",
            3600000L
    );

    @Test
    void generateAndValidateToken_succeedsForMatchingEmail() {
        String token = jwtService.generateToken(42L, "guest@craveops.com", Role.CUSTOMER);
        assertNotNull(token);
        assertEquals("guest@craveops.com", jwtService.extractEmail(token));
        assertTrue(jwtService.isTokenValid(token, "guest@craveops.com"));
        assertFalse(jwtService.isTokenValid(token, "other@craveops.com"));
    }

    @Test
    void isTokenValid_returnsFalseForTamperedToken() {
        String token = jwtService.generateToken(1L, "admin@craveops.com", Role.ADMIN);
        assertFalse(jwtService.isTokenValid(token + "tampered", "admin@craveops.com"));
    }

    @Test
    void constructorRejectsShortSecret() {
        assertThrows(IllegalArgumentException.class, () -> new JwtService("too-short", 3600000L));
    }
}
