package com.example.project1.service;

import com.example.project1.dto.AuthResponse;
import com.example.project1.dto.LoginRequest;
import com.example.project1.dto.SignupRequest;
import com.example.project1.dto.UserResponse;
import com.example.project1.exception.ApiException;
import com.example.project1.model.User;
import com.example.project1.repository.UserRepository;
import com.example.project1.security.JwtUtil;
import com.example.project1.security.PasswordUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class AuthService {

	private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

	private final UserRepository userRepository;
	private final JwtUtil jwtUtil;

	public AuthResponse signup(SignupRequest request) {
		if (request == null) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Request body is required");
		}
		String fullName = trimOrNull(request.getFullName());
		String email = trimOrNull(request.getEmail());
		String password = request.getPassword();

		if (fullName == null || fullName.length() < 2) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Full name must be at least 2 characters");
		}
		if (email == null || !EMAIL_PATTERN.matcher(email).matches()) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Please enter a valid email address");
		}
		if (password == null || password.length() < 6) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Password must be at least 6 characters");
		}

		String normalizedEmail = email.toLowerCase(Locale.ROOT);
		if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
			throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
		}

		User user = new User();
		user.setFullName(fullName);
		user.setEmail(normalizedEmail);
		user.setPasswordHash(PasswordUtil.hashPassword(password));
		User saved = userRepository.save(user);

		String token = jwtUtil.generateToken(saved.getId());
		return new AuthResponse(token, "Account created successfully", toUserResponse(saved));
	}

	public AuthResponse login(LoginRequest request) {
		if (request == null) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Request body is required");
		}
		String email = trimOrNull(request.getEmail());
		String password = request.getPassword();

		if (email == null || password == null || password.isBlank()) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Email and password are required");
		}

		User user = userRepository.findByEmailIgnoreCase(email)
			.orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

		if (!PasswordUtil.matches(password, user.getPasswordHash())) {
			throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
		}

		String token = jwtUtil.generateToken(user.getId());
		return new AuthResponse(token, "Login successful", toUserResponse(user));
	}

	public UserResponse getCurrentUser(String authHeader) {
		if (authHeader == null || !authHeader.startsWith("Bearer ")) {
			throw new ApiException(HttpStatus.UNAUTHORIZED, "Missing or invalid authorization header");
		}
		String token = authHeader.substring("Bearer ".length()).trim();
		Long userId = jwtUtil.validateAndExtractUserId(token);
		if (userId == null) {
			throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid or expired token");
		}

		User user = userRepository.findById(userId)
			.orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User no longer exists"));
		return toUserResponse(user);
	}

	private static UserResponse toUserResponse(User user) {
		return new UserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getCreatedAt());
	}

	private static String trimOrNull(String value) {
		if (value == null) {
			return null;
		}
		String trimmed = value.trim();
		return trimmed.isEmpty() ? null : trimmed;
	}
}
