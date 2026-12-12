package com.example.project1.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;

@Getter
@AllArgsConstructor
public class UserResponse {
	private Long id;
	private String fullName;
	private String email;
	private Instant createdAt;
}
