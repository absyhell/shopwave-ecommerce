package com.ecommerce.controller;

import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.dto.response.CategoryResponse;
import com.ecommerce.entity.Category;
import com.ecommerce.exception.DuplicateResourceException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.repository.CategoryRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
@Tag(name = "Categories", description = "Product category management")
public class CategoryController {

    private final CategoryRepository categoryRepository;

    @GetMapping
    @Operation(summary = "Get all top-level categories")
    @Cacheable(value = "categories", key = "'all-top-level'")
    public ResponseEntity<ApiResponse<List<CategoryResponse.Summary>>> getAllCategories() {
        List<CategoryResponse.Summary> categories = categoryRepository.findByParentIsNullAndActiveTrue()
            .stream().map(this::toSummary).toList();
        return ResponseEntity.ok(ApiResponse.success(categories));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get category details including subcategories")
    public ResponseEntity<ApiResponse<CategoryResponse.Detail>> getCategory(@PathVariable Long id) {
        Category category = categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Category", id));
        return ResponseEntity.ok(ApiResponse.success(toDetail(category)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @CacheEvict(value = "categories", allEntries = true)
    @Operation(summary = "Create a new category [ADMIN]")
    public ResponseEntity<ApiResponse<CategoryResponse.Detail>> createCategory(
        @Valid @RequestBody CategoryRequest request
    ) {
        if (categoryRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException("Category with name '" + request.getName() + "' already exists");
        }

        Category category = Category.builder()
            .name(request.getName())
            .slug(generateSlug(request.getName()))
            .description(request.getDescription())
            .imageUrl(request.getImageUrl())
            .build();

        if (request.getParentId() != null) {
            Category parent = categoryRepository.findById(request.getParentId())
                .orElseThrow(() -> new ResourceNotFoundException("Parent category", request.getParentId()));
            category.setParent(parent);
        }

        Category saved = categoryRepository.save(category);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success(toDetail(saved), "Category created successfully"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @CacheEvict(value = "categories", allEntries = true)
    @Operation(summary = "Update a category [ADMIN]")
    public ResponseEntity<ApiResponse<CategoryResponse.Detail>> updateCategory(
        @PathVariable Long id,
        @Valid @RequestBody CategoryRequest request
    ) {
        Category category = categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Category", id));

        category.setName(request.getName());
        category.setDescription(request.getDescription());
        category.setImageUrl(request.getImageUrl());

        Category updated = categoryRepository.save(category);
        return ResponseEntity.ok(ApiResponse.success(toDetail(updated), "Category updated successfully"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @CacheEvict(value = "categories", allEntries = true)
    @Operation(summary = "Deactivate a category [ADMIN]")
    public ResponseEntity<ApiResponse<Void>> deleteCategory(@PathVariable Long id) {
        Category category = categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Category", id));
        category.setActive(false);
        categoryRepository.save(category);
        return ResponseEntity.ok(ApiResponse.success("Category deactivated successfully"));
    }

    @Data
    public static class CategoryRequest {
        @NotBlank @Size(min = 2, max = 100)
        private String name;
        private String description;
        private String imageUrl;
        private Long parentId;
    }

    private CategoryResponse.Summary toSummary(Category c) {
        return CategoryResponse.Summary.builder()
            .id(c.getId()).name(c.getName()).slug(c.getSlug())
            .imageUrl(c.getImageUrl())
            .parentId(c.getParent() != null ? c.getParent().getId() : null)
            .productCount(c.getProducts().size())
            .build();
    }

    private CategoryResponse.Detail toDetail(Category c) {
        List<CategoryResponse.Summary> children = c.getChildren().stream()
            .filter(Category::isActive).map(this::toSummary).toList();
        return CategoryResponse.Detail.builder()
            .id(c.getId()).name(c.getName()).slug(c.getSlug())
            .description(c.getDescription()).imageUrl(c.getImageUrl()).active(c.isActive())
            .parentId(c.getParent() != null ? c.getParent().getId() : null)
            .parentName(c.getParent() != null ? c.getParent().getName() : null)
            .children(children).productCount(c.getProducts().size())
            .createdAt(c.getCreatedAt())
            .build();
    }

    private static final Pattern NONLATIN = Pattern.compile("[^\\w-]");
    private static final Pattern WHITESPACE = Pattern.compile("\\s+");

    private String generateSlug(String input) {
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD);
        return NONLATIN.matcher(WHITESPACE.matcher(normalized).replaceAll("-"))
            .replaceAll("").toLowerCase(Locale.ENGLISH);
    }
}
