package com.example.project1;

import com.example.project1.dto.AuthResponse;
import com.example.project1.dto.LoginRequest;
import com.example.project1.dto.SignupRequest;
import com.example.project1.dto.UserResponse;
import com.example.project1.exception.ApiException;
import com.example.project1.repository.UserRepository;
import com.example.project1.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class AuthControllerTest {

	@Autowired
	private AuthService authService;

	@Autowired
	private UserRepository userRepository;

	@BeforeEach
	void cleanDb() {
		userRepository.deleteAll();
	}

	@Test
	void signupLoginAndMeFlowWorks() {
		SignupRequest signup = new SignupRequest();
		signup.setFullName("Alice Johnson");
		signup.setEmail("alice@example.com");
		signup.setPassword("secret123");

		AuthResponse signupRes = authService.signup(signup);
		assertNotNull(signupRes.getToken());
		assertEquals("alice@example.com", signupRes.getUser().getEmail());
		assertEquals("Alice Johnson", signupRes.getUser().getFullName());

		LoginRequest login = new LoginRequest();
		login.setEmail("ALICE@example.com");
		login.setPassword("secret123");

		AuthResponse loginRes = authService.login(login);
		assertNotNull(loginRes.getToken());
		assertEquals(signupRes.getUser().getId(), loginRes.getUser().getId());

		UserResponse me = authService.getCurrentUser("Bearer " + loginRes.getToken());
		assertEquals("alice@example.com", me.getEmail());
		assertEquals("Alice Johnson", me.getFullName());
	}

	@Test
	void duplicateEmailReturnsConflict() {
		SignupRequest signup = new SignupRequest();
		signup.setFullName("Bob Smith");
		signup.setEmail("bob@example.com");
		signup.setPassword("password123");
		authService.signup(signup);

		ApiException ex = assertThrows(ApiException.class, () -> authService.signup(signup));
		assertEquals(HttpStatus.CONFLICT, ex.getStatus());
	}

	@Test
	void wrongPasswordReturnsUnauthorized() {
		SignupRequest signup = new SignupRequest();
		signup.setFullName("Carol");
		signup.setEmail("carol@example.com");
		signup.setPassword("password123");
		authService.signup(signup);

		LoginRequest login = new LoginRequest();
		login.setEmail("carol@example.com");
		login.setPassword("wrongpass");

		ApiException ex = assertThrows(ApiException.class, () -> authService.login(login));
		assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatus());
	}
}
