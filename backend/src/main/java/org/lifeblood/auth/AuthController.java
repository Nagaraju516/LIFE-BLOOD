package org.lifeblood.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/signup")
    public ResponseEntity<AuthDtos.AuthResponse> signup(
            @Valid @RequestBody AuthDtos.SignupRequest req,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(authService.signup(req, httpReq.getRemoteAddr(), httpReq.getHeader("User-Agent")));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthDtos.AuthResponse> login(
            @Valid @RequestBody AuthDtos.LoginRequest req,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(authService.login(req, httpReq.getRemoteAddr(), httpReq.getHeader("User-Agent")));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(@AuthenticationPrincipal AuthPrincipal principal) {
        authService.logout(principal);
        return ResponseEntity.ok(Map.of("status", "logged_out"));
    }

    @PostMapping("/otp/request")
    public ResponseEntity<Map<String, String>> requestOtp(@Valid @RequestBody AuthDtos.OtpRequest req) {
        String mode = authService.requestOtp(req);
        return ResponseEntity.ok(Map.of("status", mode));
    }

    @PostMapping("/otp/verify")
    public ResponseEntity<Map<String, Boolean>> verifyOtp(@Valid @RequestBody AuthDtos.OtpVerifyRequest req) {
        return ResponseEntity.ok(Map.of("verified", authService.verifyOtp(req)));
    }

    @PostMapping("/password-reset")
    public ResponseEntity<Map<String, String>> resetPassword(@Valid @RequestBody AuthDtos.PasswordResetRequest req) {
        authService.resetPassword(req);
        return ResponseEntity.ok(Map.of("status", "password_updated"));
    }
}
