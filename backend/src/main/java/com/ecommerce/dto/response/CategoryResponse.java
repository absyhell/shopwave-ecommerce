package com.ecommerce.dto.response;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

public class CategoryResponse {
    @Data @Builder
    public static class Summary {
        private Long id;
        private String name;
        private String slug;
        private String imageUrl;
        private Long parentId;
        private int productCount;
    }

    @Data @Builder
    public static class Detail {
        private Long id;
        private String name;
        private String slug;
        private String description;
        private String imageUrl;
        private boolean active;
        private Long parentId;
        private String parentName;
        private List<Summary> children;
        private int productCount;
        private LocalDateTime createdAt;
    }
}
