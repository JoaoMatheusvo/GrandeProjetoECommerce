package com.example.ecommerce.order.client;

import com.example.ecommerce.order.dto.ProductDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "ecommerce-product", path = "/api/products")
public interface ProductClient {
    
    @GetMapping("/{id}")
    ProductDTO getProduct(@PathVariable("id") Long id);
    
    @PutMapping("/{id}")
    ProductDTO updateProduct(@PathVariable("id") Long id, @RequestBody ProductDTO product);
}

