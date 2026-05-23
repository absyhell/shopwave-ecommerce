package com.ecommerce.dto.request;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ReviewRequest {
    @NotNull(message = "Rating is required")
    @Min(value = 1, message = "Rating must be at least 1")
    @Max(value = 5, message = "Rating must be at most 5")
    private Integer rating;

    @NotBlank(message = "Title is required")
    @Size(min = 5, max = 200, message = "Title must be between 5-200 characters")
    private String title;

    @NotBlank(message = "Comment is required")
    @Size(min = 10, max = 5000, message = "Comment must be between 10-5000 characters")
    private String comment;
}
