package com.example.ecommerce.auth.config;

import com.example.ecommerce.auth.model.Role;
import com.example.ecommerce.auth.model.User;
import com.example.ecommerce.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class StartupDataLoader {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    @Order(1)
    @Transactional
    CommandLineRunner load() {
        return args -> {
            log.info("Iniciando carregamento de dados iniciais do Auth Service...");
            
            // Garante que o usuário admin fixo sempre exista
            String adminEmail = "joao@gmail.com";
            String adminPassword = "123456";
            
            try {
                Optional<User> existingUserOpt = userRepository.findByEmail(adminEmail);
                User adminUser;
                
                if (existingUserOpt.isPresent()) {
                    // Atualiza o usuário existente
                    adminUser = existingUserOpt.get();
                    log.info("Atualizando usuário admin existente...");
                } else {
                    // Cria novo usuário
                    adminUser = new User();
                    adminUser.setEmail(adminEmail);
                    log.info("Criando novo usuário admin...");
                }
                
                String encodedPassword = passwordEncoder.encode(adminPassword);
                adminUser.setName("João Administrador");
                adminUser.setPassword(encodedPassword);
                adminUser.setRole(Role.ADMIN);
                
                adminUser = userRepository.save(adminUser);
                userRepository.flush(); 
                
                Optional<User> savedUser = userRepository.findByEmail(adminEmail);
                if (savedUser.isPresent()) {
                    User user = savedUser.get();
                    boolean passwordTest = passwordEncoder.matches(adminPassword, user.getPassword());
                    
                    log.info("═══════════════════════════════════════════════════════");
                    log.info(" USUÁRIO ADMIN CONFIGURADO COM SUCESSO!");
                    log.info("   Email: {}", adminEmail);
                    log.info("   Senha: {}", adminPassword);
                    log.info("   Nome: {}", user.getName());
                    log.info("   Role: {}", user.getRole());
                    log.info("   Teste de senha: {}", passwordTest ? " PASSOU" : " FALHOU");
                    log.info("═══════════════════════════════════════════════════════");
                    
                    if (!passwordTest) {
                        log.error(" ERRO CRÍTICO: Senha não confere após salvar!");
                        log.error("   Hash armazenado: {}", user.getPassword());
                    }
                } else {
                    log.error(" ERRO: Usuário não foi encontrado após salvar!");
                }
            } catch (Exception e) {
                log.error("Erro ao criar usuário admin: {}", e.getMessage(), e);
                e.printStackTrace();
            }

            // Cria usuário fixo comum se não existir
            if (!userRepository.existsByEmail("usuario@teste.com")) {
                String encodedPassword = passwordEncoder.encode("123456");
                User fixedUser = userRepository.save(User.builder()
                        .email("usuario@teste.com")
                        .name("Usuário Teste")
                        .password(encodedPassword)
                        .role(Role.USER)
                        .build());
                log.info("Usuário fixo criado: {} (senha: 123456)", fixedUser.getEmail());
            } else {
                log.info("ℹUsuário fixo já existe: usuario@teste.com");
            }
        };
    }
}

