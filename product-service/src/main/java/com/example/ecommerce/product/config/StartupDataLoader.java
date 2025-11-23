package com.example.ecommerce.product.config;

import com.example.ecommerce.product.model.Product;
import com.example.ecommerce.product.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class StartupDataLoader {

    @Bean
    public CommandLineRunner loadData(ProductRepository productRepository) {
        return args -> {
            if (productRepository.count() == 0) {
                productRepository.save(Product.builder()
                        .name("Notebook Dell")
                        .description("Notebook de alta performance")
                        .price(3500.0)
                        .stock(10)
                        .imageUrl("https://via.placeholder.com/300x200?text=Notebook+Dell")
                        .build());

                productRepository.save(Product.builder()
                        .name("Mouse Logitech")
                        .description("Mouse sem fio confortável")
                        .price(150.0)
                        .stock(50)
                        .imageUrl("https://via.placeholder.com/300x200?text=Mouse")
                        .build());

                productRepository.save(Product.builder()
                        .name("Teclado Mecânico")
                        .description("Teclado mecânico RGB")
                        .price(400.0)
                        .stock(25)
                        .imageUrl("https://via.placeholder.com/300x200?text=Teclado")
                        .build());

                productRepository.save(Product.builder()
                        .name("Monitor 27\"")
                        .description("Monitor Full HD de alta taxa de refresh")
                        .price(900.0)
                        .stock(15)
                        .imageUrl("https://via.placeholder.com/300x200?text=Monitor")
                        .build());

                productRepository.save(Product.builder()
                        .name("Webcam HD")
                        .description("Webcam Full HD com microfone")
                        .price(250.0)
                        .stock(30)
                        .imageUrl("https://via.placeholder.com/300x200?text=Webcam")
                        .build());
            }
        };
    }
}
