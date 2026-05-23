package com.ecommerce.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

public class ProductRequest {

    @Data
    public static class Create {
        @NotBlank(message = "Product name is required")
        @Size(min = 3, max = 200, message = "Name must be between 3-200 characters")
        private String name;

        @NotBlank(message = "Description is required")
        private String description;

        @Size(max = 500, message = "Short description must not exceed 500 characters")
        private String shortDescription;

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.01", message = "Price must be greater than 0")
        @Digits(integer = 8, fraction = 2, message = "Invalid price format")
        private BigDecimal price;

        @DecimalMin(value = "0.01", message = "Compare price must be greater than 0")
        private BigDecimal comparePrice;

        private BigDecimal costPrice;

        @NotNull(message = "Stock quantity is required")
        @Min(value = 0, message = "Stock quantity cannot be negative")
        private Integer stockQuantity;

        @Min(value = 0, message = "Low stock threshold cannot be negative")
        private Integer lowStockThreshold;

        @Size(max = 100, message = "SKU must not exceed 100 characters")
        private String sku;

        @NotNull(message = "Category ID is required")
        private Long categoryId;

        private String brand;
        private Double weight;
        private boolean featured;
        private boolean digital;
    }

    @Data
    public static class Update {
        @Size(min = 3, max = 200, message = "Name must be between 3-200 characters")
        private String name;
        private String description;
        private String shortDescription;

        @DecimalMin(value = "0.01", message = "Price must be greater than 0")
        private BigDecimal price;
        private BigDecimal comparePrice;
        private BigDecimal costPrice;

        @Min(value = 0, message = "Stock quantity cannot be negative")
        private Integer stockQuantity;
        private Integer lowStockThreshold;
        private String sku;
        private Long categoryId;
        private String brand;
        private Double weight;
        private Boolean featured;
        private Boolean active;
    }

    @Data
    public static class StockUpdate {
        @NotNull(message = "Quantity is required")
        private Integer quantity;

        @NotBlank(message = "Operation is required")
        @Pattern(regexp = "ADD|SUBTRACT|SET", message = "Operation must be ADD, SUBTRACT, or SET")
        private String operation;

        private String reason;
    }
}
