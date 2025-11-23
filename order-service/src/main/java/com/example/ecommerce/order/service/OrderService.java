package com.example.ecommerce.order.service;

import com.example.ecommerce.order.client.ProductClient;
import com.example.ecommerce.order.domain.Order;
import com.example.ecommerce.order.domain.OrderItem;
import com.example.ecommerce.order.dto.CreateOrderRequest;
import com.example.ecommerce.order.dto.ProductDTO;
import com.example.ecommerce.order.repository.OrderRepository;
import jakarta.persistence.EntityManager;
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
    private final ProductClient productClient;
    private final EntityManager entityManager;

    public OrderService(OrderRepository orderRepository, ProductClient productClient, EntityManager entityManager) {
        this.orderRepository = orderRepository;
        this.productClient = productClient;
        this.entityManager = entityManager;
    }

    public Order createOrder(CreateOrderRequest req) {
        List<OrderItem> items = req.getItems().stream().map(i -> {
            ProductDTO product = productClient.getProduct(i.getProductId());
            
            if (product == null) {
                throw new EntityNotFoundException("Product not found: " + i.getProductId());
            }
            
            if (product.getStock() < i.getQuantity()) {
                throw new IllegalArgumentException("Not enough stock for product: " + product.getId());
            }
            
            // Atualiza o estoque do produto via Feign Client
            product.setStock(product.getStock() - i.getQuantity());
            productClient.updateProduct(product.getId(), product);

            return OrderItem.builder()
                    .productId(product.getId())
                    .productName(product.getName())
                    .quantity(i.getQuantity())
                    .unitPrice(product.getPrice())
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

        // Salva o pedido e garante que seja persistido
        Order savedOrder = orderRepository.save(order);
        entityManager.flush();
        
        return savedOrder;
    }

    public List<Order> listAll() {
        return orderRepository.findAll();
    }

    public Order get(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Order not found: " + id));
    }
}

