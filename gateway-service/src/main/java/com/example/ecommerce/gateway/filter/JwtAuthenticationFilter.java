package com.example.ecommerce.gateway.filter;

import com.example.ecommerce.gateway.util.JwtUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.util.List;

@Slf4j
@Component
public class JwtAuthenticationFilter implements GlobalFilter, Ordered {

    @Autowired
    private JwtUtil jwtUtil;

    private static final List<String> PUBLIC_PATHS = List.of(
            "/api/auth/login",
            "/api/auth/register",
            "/api/auth/debug",
            "/actuator"
    );
    
    private static final List<String> PUBLIC_PRODUCT_PATHS = List.of(
            "/api/products"
    );

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();
        String method = request.getMethod() != null ? request.getMethod().name() : "GET";

        log.debug("Verificando autenticação para {} {}", method, path);

        // Permite acesso a rotas públicas
        if (isPublicPath(path, method)) {
            log.debug("Path {} {} é público, permitindo acesso", method, path);
            return chain.filter(exchange);
        }

        // Verifica se há token JWT
        String authHeader = request.getHeaders().getFirst("Authorization");
        
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            log.warn("Token JWT não encontrado para path: {}", path);
            return onError(exchange, "Token de autenticação não fornecido", HttpStatus.UNAUTHORIZED);
        }

        try {
            String token = authHeader.substring(7);
            
            // Valida o token
            if (!jwtUtil.validateToken(token)) {
                log.warn("Token JWT inválido para path: {}", path);
                return onError(exchange, "Token de autenticação inválido", HttpStatus.UNAUTHORIZED);
            }

            // Extrai informações do token e adiciona aos headers
            String email = jwtUtil.getEmailFromToken(token);
            String role = jwtUtil.getRoleFromToken(token);

            // Adiciona headers customizados para os microserviços
            ServerHttpRequest modifiedRequest = request.mutate()
                    .header("X-User-Email", email)
                    .header("X-User-Role", role)
                    .build();

            log.debug("Token JWT válido para usuário: {} (role: {})", email, role);

            return chain.filter(exchange.mutate().request(modifiedRequest).build());

        } catch (Exception e) {
            log.error("Erro ao processar token JWT: {}", e.getMessage());
            return onError(exchange, "Erro ao processar token de autenticação", HttpStatus.UNAUTHORIZED);
        }
    }

    private boolean isPublicPath(String path, String method) {
        // Normaliza o path removendo barra final
        String normalizedPath = path.endsWith("/") && path.length() > 1 
            ? path.substring(0, path.length() - 1) 
            : path;
        
        // Rotas públicas completas
        if (PUBLIC_PATHS.stream().anyMatch(normalizedPath::startsWith)) {
            return true;
        }

        // Permite criar pedidos sem autenticação (POST em /api/orders)
        if ("POST".equalsIgnoreCase(method) && normalizedPath.equals("/api/orders")) {
            log.debug("Permitindo POST em /api/orders sem autenticação");
            return true;
        }
        
        // GET em /api/products é público (listagem)
        if ("GET".equalsIgnoreCase(method) && normalizedPath.equals("/api/products")) {
            return true;
        }
        
        // GET em produtos específicos também é público
        if ("GET".equalsIgnoreCase(method) && normalizedPath.matches("/api/products/\\d+")) {
            return true;
        }
        
        return false;
    }

    private Mono<Void> onError(ServerWebExchange exchange, String message, HttpStatus status) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(status);
        response.getHeaders().add("Content-Type", "application/json");
        
        String body = String.format("{\"error\":\"%s\",\"status\":%d}", message, status.value());
        return response.writeWith(Mono.just(response.bufferFactory().wrap(body.getBytes(StandardCharsets.UTF_8))));
    }

    @Override
    public int getOrder() {
        return -100; // Alta prioridade
    }
}

