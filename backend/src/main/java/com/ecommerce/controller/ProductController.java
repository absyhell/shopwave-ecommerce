package com.ecommerce.controller;

import com.ecommerce.dto.request.ProductRequest;
import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.dto.response.ProductResponse;
import com.ecommerce.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Products", description = "Product browsing, search, and management")
public class ProductController {

    private final ProductService productService;

    @GetMapping("/products")
    @Operation(summary = "Get all active products with pagination")
    public ResponseEntity<ApiResponse<Page<ProductResponse.Summary>>> getAllProducts(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size,
        @RequestParam(defaultValue = "createdAt") String sort,
        @RequestParam(defaultValue = "desc") String dir
    ) {
        Sort sorting = dir.equalsIgnoreCase("desc") ? Sort.by(sort).descending() : Sort.by(sort).ascending();
        Page<ProductResponse.Summary> products = productService.getAllProducts(PageRequest.of(page, size, sorting));
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    @GetMapping("/products/search")
    @Operation(summary = "Search and filter products")
    public ResponseEntity<ApiResponse<Page<ProductResponse.Summary>>> searchProducts(
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) Long categoryId,
        @RequestParam(required = false) BigDecimal minPrice,
        @RequestParam(required = false) BigDecimal maxPrice,
        @RequestParam(required = false) String brand,
        @RequestParam(required = false) Boolean inStock,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size,
        @RequestParam(defaultValue = "createdAt") String sort,
        @RequestParam(defaultValue = "desc") String dir
    ) {
        return ResponseEntity.ok(ApiResponse.success(
            productService.searchProducts(keyword, categoryId, minPrice, maxPrice, brand, inStock, page, size, sort, dir)
        ));
    }

    @GetMapping("/products/featured")
    @Operation(summary = "Get featured products")
    public ResponseEntity<ApiResponse<List<ProductResponse.Summary>>> getFeaturedProducts() {
        return ResponseEntity.ok(ApiResponse.success(productService.getFeaturedProducts()));
    }

    @GetMapping("/products/best-sellers")
    @Operation(summary = "Get best-selling products")
    public ResponseEntity<ApiResponse<List<ProductResponse.Summary>>> getBestSellers(
        @RequestParam(defaultValue = "8") int limit
    ) {
        return ResponseEntity.ok(ApiResponse.success(productService.getBestSellers(limit)));
    }

    @GetMapping("/products/new-arrivals")
    @Operation(summary = "Get newly added products")
    public ResponseEntity<ApiResponse<List<ProductResponse.Summary>>> getNewArrivals(
        @RequestParam(defaultValue = "8") int limit
    ) {
        return ResponseEntity.ok(ApiResponse.success(productService.getNewArrivals(limit)));
    }

    @GetMapping("/products/brands")
    @Operation(summary = "Get all available product brands")
    public ResponseEntity<ApiResponse<List<String>>> getAllBrands() {
        return ResponseEntity.ok(ApiResponse.success(productService.getAllBrands()));
    }

    @GetMapping("/products/{slug}")
    @Operation(summary = "Get product details by slug")
    public ResponseEntity<ApiResponse<ProductResponse.Detail>> getProductBySlug(
        @PathVariable String slug
    ) {
        return ResponseEntity.ok(ApiResponse.success(productService.getProductBySlug(slug)));
    }

    @GetMapping("/categories/{categoryId}/products")
    @Operation(summary = "Get products by category")
    public ResponseEntity<ApiResponse<Page<ProductResponse.Summary>>> getProductsByCategory(
        @PathVariable Long categoryId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size,
        @RequestParam(defaultValue = "createdAt") String sort,
        @RequestParam(defaultValue = "desc") String dir
    ) {
        Sort sorting = dir.equalsIgnoreCase("desc") ? Sort.by(sort).descending() : Sort.by(sort).ascending();
        return ResponseEntity.ok(ApiResponse.success(
            productService.getProductsByCategory(categoryId, PageRequest.of(page, size, sorting))
        ));
    }

    // Admin endpoints
    @PostMapping("/admin/products")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Create a new product [ADMIN]")
    public ResponseEntity<ApiResponse<ProductResponse.Detail>> createProduct(
        @Valid @RequestBody ProductRequest.Create request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success(productService.createProduct(request), "Product created successfully"));
    }

    @PutMapping("/admin/products/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Update an existing product [ADMIN]")
    public ResponseEntity<ApiResponse<ProductResponse.Detail>> updateProduct(
        @PathVariable Long id,
        @Valid @RequestBody ProductRequest.Update request
    ) {
        return ResponseEntity.ok(ApiResponse.success(productService.updateProduct(id, request), "Product updated successfully"));
    }

    @PostMapping(value = "/admin/products/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Upload product image to Cloudinary [ADMIN]")
    public ResponseEntity<ApiResponse<ProductResponse.ImageResponse>> uploadImage(
        @PathVariable Long id,
        @RequestParam("file") MultipartFile file,
        @RequestParam(defaultValue = "false") boolean primary
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success(productService.uploadProductImage(id, file, primary), "Image uploaded successfully"));
    }

    @PatchMapping("/admin/products/{id}/stock")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Update product stock [ADMIN]")
    public ResponseEntity<ApiResponse<Void>> updateStock(
        @PathVariable Long id,
        @Valid @RequestBody ProductRequest.StockUpdate request
    ) {
        productService.updateStock(id, request);
        return ResponseEntity.ok(ApiResponse.success("Stock updated successfully"));
    }

    @DeleteMapping("/admin/products/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Deactivate a product [ADMIN]")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok(ApiResponse.success("Product deactivated successfully"));
    }
}
