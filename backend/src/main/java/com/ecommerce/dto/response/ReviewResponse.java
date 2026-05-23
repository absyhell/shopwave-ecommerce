package com.ecommerce.dto.response;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data @Builder
public class ReviewResponse {
    private Long id;
    private Long userId;
    private String userName;
    private String userAvatar;
    private Integer rating;
    private String title;
    private String comment;
    private boolean verifiedPurchase;
    private Integer helpfulCount;
    private LocalDateTime createdAt;
}
