package com.foundit.service;

import com.foundit.dto.RegisterRequest;
import com.foundit.entity.Role;
import com.foundit.entity.User;
import com.foundit.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public User register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email already registered");
        }
        User user = User.builder()
                .fullName(request.fullName())
                .email(request.email().toLowerCase())
                .phone(request.phone())
                .passwordHash(passwordEncoder.encode(request.password()))
                .role("ADMIN".equalsIgnoreCase(request.role()) ? Role.ADMIN : Role.USER)
                .status("ACTIVE")
                .createdAt(LocalDateTime.now())
                .build();
        return userRepository.save(user);
    }

    public User requireExisting(String email) {
        return userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));
    }
}
