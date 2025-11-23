package com.example.ecommerce.auth.service;

import com.example.ecommerce.auth.dto.AuthResponse;
import com.example.ecommerce.auth.dto.LoginRequest;
import com.example.ecommerce.auth.dto.RegisterRequest;
import com.example.ecommerce.auth.model.User;
import com.example.ecommerce.auth.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {
    
    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;

    public AuthResponse login(LoginRequest request) {
        log.info("═══════════════════════════════════════════════════════");
        log.info(" Tentativa de login");
        log.info("   Email: {}", request.getEmail());
        log.info("   Senha recebida: [PROTEGIDA]");
        
        User user;
        try {
            user = userService.findByEmail(request.getEmail());
            log.info(" Usuário encontrado: {}", user.getEmail());
            log.info("   Nome: {}", user.getName());
            log.info("   Role: {}", user.getRole());
        } catch (IllegalArgumentException e) {
            log.warn(" Usuário não encontrado para email: {}", request.getEmail());
            throw new IllegalArgumentException("Credenciais inválidas. Verifique seu e-mail e senha.");
        }
        
        // Verifica se a senha está correta
        log.info("Verificando senha...");
        boolean passwordMatches = passwordEncoder.matches(request.getPassword(), user.getPassword());
        log.info("   Resultado: {}", passwordMatches ? " SENHA CORRETA" : " SENHA INCORRETA");
        log.info("   Hash armazenado: {}", user.getPassword());
        
        if (!passwordMatches) {
            log.error("FALHA NA AUTENTICAÇÃO - Senha não confere");
            log.error("   Email tentado: {}", request.getEmail());
            log.error("   Hash no banco: {}", user.getPassword());
            throw new IllegalArgumentException("Credenciais inválidas. Verifique seu e-mail e senha.");
        }

        log.info(" Autenticação bem-sucedida!");
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        log.info("   Token gerado: [PROTEGIDO]");
        log.info("═══════════════════════════════════════════════════════");

        return AuthResponse.builder()
                .token(token)
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole())
                .build();
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        User user = userService.register(request);
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());

        return AuthResponse.builder()
                .token(token)
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole())
                .build();
    }
}

