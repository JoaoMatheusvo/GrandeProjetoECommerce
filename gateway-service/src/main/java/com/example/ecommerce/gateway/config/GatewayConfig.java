package com.example.ecommerce.gateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
                // Rota para Auth Service
                .route("auth-service", r -> r
                        .path("/api/auth/**")
                        .uri("lb://ecommerce-auth"))
                
                // Rota para Product Service
                .route("product-service", r -> r
                        .path("/api/products/**")
                        .uri("lb://ecommerce-product"))
                
                // Rota para Order Service
                .route("order-service", r -> r
                        .path("/api/orders/**")
                        .uri("lb://ecommerce-order"))
                
                // Rota para User Service
                .route("user-service", r -> r
                        .path("/api/users/**")
                        .uri("lb://ecommerce-user"))
                
                .build();
    }
}

