package com.example.ecommerce.service;

import com.example.ecommerce.dto.CreateOrderRequest;
import com.example.ecommerce.model.Order;
import com.example.ecommerce.model.OrderItem;
import com.example.ecommerce.model.Product;
import com.example.ecommerce.repository.OrderRepository;
import com.example.ecommerce.repository.ProductRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class OrderService {
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    public Order createOrder(CreateOrderRequest req) {
        List<OrderItem> items = req.getItems().stream().map(i -> {
            Product p = productRepository.findById(i.getProductId())
                    .orElseThrow(() -> new EntityNotFoundException("Product not found: " + i.getProductId()));
            if (p.getStock() < i.getQuantity()) {
                throw new IllegalArgumentException("Not enough stock for product: " + p.getId());
            }
            // reduce stock
            p.setStock(p.getStock() - i.getQuantity());
            productRepository.save(p);

            return OrderItem.builder()
                    .productId(p.getId())
                    .productName(p.getName())
                    .quantity(i.getQuantity())
                    .unitPrice(p.getPrice())
                    .build();
        }).collect(Collectors.toList());

        double total = items.stream().mapToDouble(it -> it.getUnitPrice() * it.getQuantity()).sum();

        // Gera código de rastreio automático (formato Correios: 2 letras + 9 dígitos + 2 letras)
        String letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        String firstLetter = String.valueOf(letters.charAt((int)(Math.random() * 26)));
        String lastLetter = String.valueOf(letters.charAt((int)(Math.random() * 26)));
        String digits = String.format("%09d", (long)(Math.random() * 999999999));
        String trackingCode = firstLetter + digits + lastLetter + "BR";
        
        // Status inicial sempre "Em preparação" para novos pedidos
        String shippingStatus = "Em preparação";

        Order order = Order.builder()
                .createdAt(OffsetDateTime.now())
                .items(items)
                .total(total)
                .shippingCompany("Correios")
                .trackingCode(trackingCode)
                .shippingAddress(req.getShippingAddress() != null && !req.getShippingAddress().isEmpty() 
                    ? req.getShippingAddress() 
                    : "Endereço não informado")
                .shippingStatus(shippingStatus)
                .build();

        return orderRepository.save(order);
    }

    public List<Order> listAll() {
        return orderRepository.findAll();
    }

    public Order get(Long id) {
        return orderRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Order not found: " + id));
    }
}
