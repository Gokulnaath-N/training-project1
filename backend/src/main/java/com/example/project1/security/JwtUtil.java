package com.example.project1.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class JwtUtil {

	private static final String HEADER_JSON = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";
	private static final Pattern SUB_PATTERN = Pattern.compile("\"sub\":\"(\\d+)\"");
	private static final Pattern EXP_PATTERN = Pattern.compile("\"exp\":(\\d+)");

	private final byte[] secretBytes;
	private final long expirationMs;

	public JwtUtil(
		@Value("${app.jwt.secret}") String secret,
		@Value("${app.jwt.expiration-ms}") long expirationMs
	) {
		this.secretBytes = secret.getBytes(StandardCharsets.UTF_8);
		this.expirationMs = expirationMs;
	}

	public String generateToken(Long userId) {
		long nowSec = Instant.now().getEpochSecond();
		long expSec = nowSec + Math.max(1L, expirationMs / 1000L);

		String header = base64UrlEncode(HEADER_JSON.getBytes(StandardCharsets.UTF_8));
		String payloadJson = "{\"sub\":\"" + userId + "\",\"iat\":" + nowSec + ",\"exp\":" + expSec + "}";
		String payload = base64UrlEncode(payloadJson.getBytes(StandardCharsets.UTF_8));

		String signingInput = header + "." + payload;
		String signature = base64UrlEncode(hmacSha256(signingInput));
		return signingInput + "." + signature;
	}

	public Long validateAndExtractUserId(String token) {
		if (token == null || token.isBlank()) {
			return null;
		}
		String[] parts = token.split("\\.");
		if (parts.length != 3) {
			return null;
		}
		String signingInput = parts[0] + "." + parts[1];
		byte[] expectedSig = hmacSha256(signingInput);
		byte[] actualSig;
		try {
			actualSig = Base64.getUrlDecoder().decode(parts[2]);
		} catch (IllegalArgumentException e) {
			return null;
		}
		if (!MessageDigest.isEqual(expectedSig, actualSig)) {
			return null;
		}

		String payloadJson;
		try {
			payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
		} catch (IllegalArgumentException e) {
			return null;
		}

		Matcher expMatcher = EXP_PATTERN.matcher(payloadJson);
		Matcher subMatcher = SUB_PATTERN.matcher(payloadJson);
		if (!expMatcher.find() || !subMatcher.find()) {
			return null;
		}
		long exp = Long.parseLong(expMatcher.group(1));
		if (Instant.now().getEpochSecond() >= exp) {
			return null;
		}
		return Long.parseLong(subMatcher.group(1));
	}

	private byte[] hmacSha256(String data) {
		try {
			Mac mac = Mac.getInstance("HmacSHA256");
			mac.init(new SecretKeySpec(secretBytes, "HmacSHA256"));
			return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
		} catch (Exception e) {
			throw new IllegalStateException("JWT signing failed", e);
		}
	}

	private static String base64UrlEncode(byte[] bytes) {
		return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
	}
}
