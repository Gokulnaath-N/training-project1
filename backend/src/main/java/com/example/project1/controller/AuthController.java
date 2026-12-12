package com.example.project1.controller;

import com.example.project1.dto.AuthResponse;
import com.example.project1.dto.LoginRequest;
import com.example.project1.dto.SignupRequest;
import com.example.project1.dto.UserResponse;
import com.example.project1.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

	private final AuthService authService;

	@PostMapping("/signup")
	public ResponseEntity<AuthResponse> signup(@RequestBody SignupRequest request) {
		return ResponseEntity.status(HttpStatus.CREATED).body(authService.signup(request));
	}

	@PostMapping("/login")
	public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
		return ResponseEntity.ok(authService.login(request));
	}

	@GetMapping("/me")
	public ResponseEntity<UserResponse> me(
		@RequestHeader(value = "Authorization", required = false) String authorization
	) {
		return ResponseEntity.ok(authService.getCurrentUser(authorization));
	}

	@PostMapping("/logout")
	public ResponseEntity<Map<String, String>> logout() {
		return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
	}
}
