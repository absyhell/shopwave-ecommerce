package com.ecommerce.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class SwaggerConfig {

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
            .info(apiInfo())
            .servers(List.of(
                new Server().url(baseUrl).description("Current Server"),
                new Server().url("https://api.shopwave.com").description("Production Server")
            ))
            .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
            .components(new Components()
                .addSecuritySchemes("bearerAuth",
                    new SecurityScheme()
                        .name("bearerAuth")
                        .type(SecurityScheme.Type.HTTP)
                        .scheme("bearer")
                        .bearerFormat("JWT")
                        .description("Enter your JWT token. Obtain it by logging in via /api/v1/auth/login")
                )
            );
    }

    private Info apiInfo() {
        return new Info()
            .title("ShopWave E-Commerce REST API")
            .description("""
                ## ShopWave E-Commerce Platform API
                
                A production-grade RESTful API built with Spring Boot 3, featuring:
                - JWT Authentication with access & refresh tokens
                - Role-based authorization (ADMIN, USER)
                - Product management with search, filtering, and sorting
                - Shopping cart and wishlist
                - Order management and tracking
                - Stripe payment integration
                - Redis caching for optimal performance
                - Coupon and discount engine
                - Reviews and ratings system
                """)
            .version("1.0.0")
            .contact(new Contact()
                .name("ShopWave Team")
                .email("dev@shopwave.com")
                .url("https://github.com/yourusername/shopwave"))
            .license(new License()
                .name("MIT License")
                .url("https://opensource.org/licenses/MIT"));
    }
}
