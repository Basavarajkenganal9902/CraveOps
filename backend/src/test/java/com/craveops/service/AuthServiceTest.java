package com.craveops.service;

import com.craveops.dto.AuthResponse;
import com.craveops.dto.LoginRequest;
import com.craveops.dto.RegisterRequest;
import com.craveops.entity.Role;
import com.craveops.entity.User;
import com.craveops.exception.ConflictException;
import com.craveops.exception.UnauthorizedException;
import com.craveops.repository.UserRepository;
import com.craveops.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    private PasswordEncoder passwordEncoder;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        JwtService jwtService = new JwtService("TestSecretKeyForCraveOpsAuthUnitTestingLongEnough98765!", 3600000L);
        authService = new AuthService(userRepository, passwordEncoder, jwtService);
    }

    @Test
    void register_hashesPasswordAndAssignsCustomerRole() {
        when(userRepository.existsByEmailIgnoreCase("maya@example.com")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(10L);
            return u;
        });

        AuthResponse res = authService.register(new RegisterRequest("Maya Lin", "MAYA@example.com", "StrongPass1!", "555-0100"));

        assertNotNull(res.token());
        assertEquals("maya@example.com", res.user().email());
        assertEquals(Role.CUSTOMER, res.user().role());
        assertTrue(res.user().active());
    }

    @Test
    void register_throwsConflictWhenEmailExists() {
        when(userRepository.existsByEmailIgnoreCase("taken@example.com")).thenReturn(true);
        assertThrows(ConflictException.class, () ->
                authService.register(new RegisterRequest("Dup User", "taken@example.com", "StrongPass1!", null)));
    }

    @Test
    void login_rejectsWrongPassword() {
        User user = new User();
        user.setId(1L);
        user.setEmail("maya@example.com");
        user.setPasswordHash(passwordEncoder.encode("CorrectPass1!"));
        user.setRole(Role.CUSTOMER);
        user.setActive(true);
        when(userRepository.findByEmailIgnoreCase("maya@example.com")).thenReturn(Optional.of(user));

        assertThrows(UnauthorizedException.class, () ->
                authService.login(new LoginRequest("maya@example.com", "WrongPass!")));
    }
}
