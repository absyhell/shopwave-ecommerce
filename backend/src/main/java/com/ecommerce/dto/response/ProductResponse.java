package com.ecommerce.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class ProductResponse {

    @Data
    @Builder
    public static class Summary {
        private Long id;
        private String name;
        private String slug;
        private String shortDescription;
        private BigDecimal price;
        private BigDecimal comparePrice;
        private BigDecimal discountPercentage;
        private String primaryImageUrl;
        private String brand;
        private Integer stockQuantity;
        private boolean inStock;
        private boolean featured;
        private BigDecimal averageRating;
        private Integer reviewCount;
        private Integer soldCount;
        private String categoryName;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    public static class Detail {
        private Long id;
        private String name;
        private String slug;
        private String description;
        private String shortDescription;
        private BigDecimal price;
        private BigDecimal comparePrice;
        private BigDecimal costPrice;
        private BigDecimal discountPercentage;
        private Integer stockQuantity;
        private Integer lowStockThreshold;
        private boolean inStock;
        private boolean lowStock;
        private String sku;
        private String brand;
        private Double weight;
        private boolean featured;
        private boolean digital;
        private boolean active;
        private BigDecimal averageRating;
        private Integer reviewCount;
        private Integer soldCount;
        private CategoryResponse.Summary category;
        private List<ImageResponse> images;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Data
    @Builder
    public static class ImageResponse {
        private Long id;
        private String imageUrl;
        private String altText;
        private Integer sortOrder;
        private boolean primary;
    }

    @Data
    @Builder
    public static class AdminDetail {
        private Long id;
        private String name;
        private String slug;
        private String description;
        private BigDecimal price;
        private BigDecimal comparePrice;
        private BigDecimal costPrice;
        private Integer stockQuantity;
        private Integer lowStockThreshold;
        private String sku;
        private String brand;
        private boolean featured;
        private boolean active;
        private BigDecimal averageRating;
        private Integer reviewCount;
        private Integer soldCount;
        private CategoryResponse.Summary category;
        private List<ImageResponse> images;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }
}
