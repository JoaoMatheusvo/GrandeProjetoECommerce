package com.example.ecommerce.config;

import com.example.ecommerce.model.Product;
import com.example.ecommerce.model.Role;
import com.example.ecommerce.model.User;
import com.example.ecommerce.repository.ProductRepository;
import com.example.ecommerce.repository.UserRepository;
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
    CommandLineRunner load(ProductRepository productRepository) {
        return args -> {
            log.info("🚀 Iniciando carregamento de dados iniciais...");
            
            // Garante que o usuário admin fixo sempre exista
            String adminEmail = "joao@gmail.com";
            String adminPassword = "123456";
            
            try {
                Optional<User> existingUserOpt = userRepository.findByEmail(adminEmail);
                User adminUser;
                
                if (existingUserOpt.isPresent()) {
                    // Atualiza o usuário existente
                    adminUser = existingUserOpt.get();
                    log.info("🔄 Atualizando usuário admin existente...");
                } else {
                    // Cria novo usuário
                    adminUser = new User();
                    adminUser.setEmail(adminEmail);
                    log.info("🆕 Criando novo usuário admin...");
                }
                
                // Define os dados do usuário
                String encodedPassword = passwordEncoder.encode(adminPassword);
                adminUser.setName("João Administrador");
                adminUser.setPassword(encodedPassword);
                adminUser.setRole(Role.ADMIN);
                
                // Salva o usuário
                adminUser = userRepository.save(adminUser);
                userRepository.flush(); 
                
                // Verifica se foi salvo e testa a senha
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
                log.error(" Erro ao criar usuário admin: {}", e.getMessage(), e);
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
                log.info(" Usuário fixo criado: {} (senha: 123456)", fixedUser.getEmail());
            } else {
                log.info("ℹ Usuário fixo já existe: usuario@teste.com");
            }

            // Verifica se já existem produtos, se não existir, cria os produtos iniciais
            if (productRepository.count() == 0) {
                productRepository.save(Product.builder()
                        .name("Notebook Huawei")
                        .description("Notebook moderno e elegante, design fino com tela de alta qualidade. Perfeito para trabalho e entretenimento. Processador de última geração, 8GB RAM, SSD 256GB.")
                        .price(3500.0)
                        .stock(10)
                        .imageUrl("https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800&h=600&fit=crop&q=80")
                        .build());
                productRepository.save(Product.builder().name("Mouse").description("Wireless mouse").price(80.0).stock(50).build());
                productRepository.save(Product.builder().name("Keyboard").description("Mechanical keyboard").price(220.0).stock(20).build());
            } else {
                // Se já existem produtos, verifica se o notebook existe e atualiza com imagem
                productRepository.findAll().stream()
                    .filter(p -> p.getName().equals("Notebook") || p.getName().equals("Notebook Huawei"))
                    .findFirst()
                    .ifPresentOrElse(
                        notebook -> {
                            // Atualiza o notebook existente com a imagem
                            if (notebook.getImageUrl() == null || notebook.getImageUrl().isEmpty()) {
                                notebook.setName("Notebook Huawei");
                                notebook.setDescription("Notebook moderno e elegante, design fino com tela de alta qualidade. Perfeito para trabalho e entretenimento. Processador de última geração, 8GB RAM, SSD 256GB.");
                                notebook.setImageUrl("https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800&h=600&fit=crop&q=80");
                                productRepository.save(notebook);
                            }
                        },
                        () -> {
                            // Se não existe notebook, cria um novo
                            productRepository.save(Product.builder()
                                    .name("Notebook Huawei")
                                    .description("Notebook moderno e elegante, design fino com tela de alta qualidade. Perfeito para trabalho e entretenimento. Processador de última geração, 8GB RAM, SSD 256GB.")
                                    .price(3500.0)
                                    .stock(10)
                                    .imageUrl("https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800&h=600&fit=crop&q=80")
                                    .build());
                        }
                    );
            }
        };
    }
}
