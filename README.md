# 🛒 E-Commerce High-Tech

Sistema completo de e-commerce com arquitetura de microserviços usando **Java 21**, **Spring Boot 3.2.0** e **React**.

## Para rodar:

### Pré-requisitos
- **Java 21+**
- **Maven 3.6+**
- **Node.js 18+** e **npm**

### Microserviços

⚠️ **Inicie nesta ordem:**

1. **Eureka Discovery** (porta 8761)
```bash
cd ecommerce-discovery && mvn spring-boot:run
```

2. **API Gateway** (porta 8080)
```bash
cd ecommerce-gateway && mvn spring-boot:run
```

3. **Auth Service** (porta 8081)
```bash
cd ecommerce-auth && mvn spring-boot:run
```

4. **Product Service** (porta 8082)
```bash
cd ecommerce-product && mvn spring-boot:run
```

5. **Order Service** (porta 8083)
```bash
cd ecommerce-order && mvn spring-boot:run
```

6. **User Service** (porta 8084)
```bash
cd ecommerce-user && mvn spring-boot:run
```

7. **Frontend** (porta 5173)
```bash
cd ecommerce-frontend
npm install
npm run dev
```

## 💾 Banco de Dados H2

### Microserviços
- **Auth:** http://localhost:8081/h2-console → `jdbc:h2:file:./data/authdb`
- **Product:** http://localhost:8082/h2-console → `jdbc:h2:file:./data/productdb`
- **Order:** http://localhost:8083/h2-console → `jdbc:h2:file:./data/orderdb`
- **User:** http://localhost:8084/h2-console → `jdbc:h2:file:./data/userdb`

**Credenciais:** `sa` / (vazio)

## 🛠️ Tecnologias

**Backend:**
- Java 21, Spring Boot 3.2.0
- Spring Security + JWT
- Spring Cloud (Eureka, Gateway)
- H2 Database
- Maven

**Frontend:**
- React 19.1.1
- Vite 7.1.7
- Tailwind CSS
- Axios

## 🌐 URLs Importantes

- **Frontend:** http://localhost:5173
- **Eureka Dashboard:** http://localhost:8761 (microserviços)