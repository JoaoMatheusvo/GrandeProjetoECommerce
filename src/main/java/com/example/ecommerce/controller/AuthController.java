package com.example.ecommerce.controller;

import com.example.ecommerce.dto.AuthResponse;
import com.example.ecommerce.dto.LoginRequest;
import com.example.ecommerce.dto.RegisterRequest;
import com.example.ecommerce.model.User;
import com.example.ecommerce.repository.UserRepository;
import com.example.ecommerce.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {
    
    private final AuthService authService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            AuthResponse response = authService.login(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            AuthResponse response = authService.register(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Endpoint temporário para debug - REMOVER EM PRODUÇÃO
    @GetMapping("/debug/users")
    public ResponseEntity<?> debugUsers() {
        try {
            List<User> users = userRepository.findAll();
            List<Map<String, Object>> userList = users.stream()
                    .map(user -> {
                        Map<String, Object> userMap = new HashMap<>();
                        userMap.put("id", user.getId());
                        userMap.put("email", user.getEmail());
                        userMap.put("name", user.getName());
                        userMap.put("role", user.getRole());
                        userMap.put("passwordHash", user.getPassword());
                        userMap.put("passwordStartsWith", user.getPassword() != null && user.getPassword().length() > 0 ? user.getPassword().substring(0, Math.min(10, user.getPassword().length())) : "null");
                        return userMap;
                    })
                    .collect(Collectors.toList());
            
            Map<String, Object> response = new HashMap<>();
            response.put("totalUsers", users.size());
            response.put("users", userList);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Erro ao buscar usuários para debug", e);
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    // Endpoint temporário para testar senha - REMOVER EM PRODUÇÃO
    @PostMapping("/debug/test-password")
    public ResponseEntity<?> testPassword(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String password = request.get("password");
            
            if (email == null || password == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Email e senha são obrigatórios");
                return ResponseEntity.badRequest().body(error);
            }
            
            User user = userRepository.findByEmail(email)
                    .orElse(null);
            
            Map<String, Object> response = new HashMap<>();
            response.put("userExists", user != null);
            
            if (user != null) {
                response.put("userEmail", user.getEmail());
                response.put("userName", user.getName());
                response.put("userRole", user.getRole());
                response.put("passwordHash", user.getPassword());
                
                boolean matches = passwordEncoder.matches(password, user.getPassword());
                response.put("passwordMatches", matches);
                
                // Teste direto
                response.put("testPassword", password);
                response.put("storedHash", user.getPassword());
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Erro ao testar senha", e);
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}

