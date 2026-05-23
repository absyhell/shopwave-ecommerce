package com.ecommerce.service;

import com.ecommerce.dto.request.ProductRequest;
import com.ecommerce.dto.response.ProductResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;

public interface ProductService {
    Page<ProductResponse.Summary> getAllProducts(Pageable pageable);
    ProductResponse.Detail getProductBySlug(String slug);
    ProductResponse.Detail getProductById(Long id);
    Page<ProductResponse.Summary> searchProducts(
        String keyword, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice,
        String brand, Boolean inStock, int page, int size, String sortBy, String sortDir);
    List<ProductResponse.Summary> getFeaturedProducts();
    List<ProductResponse.Summary> getBestSellers(int limit);
    List<ProductResponse.Summary> getNewArrivals(int limit);
    Page<ProductResponse.Summary> getProductsByCategory(Long categoryId, Pageable pageable);
    List<String> getAllBrands();
    ProductResponse.Detail createProduct(ProductRequest.Create request);
    ProductResponse.Detail updateProduct(Long id, ProductRequest.Update request);
    ProductResponse.ImageResponse uploadProductImage(Long productId, MultipartFile file, boolean primary);
    void deleteProduct(Long id);
    void updateStock(Long id, ProductRequest.StockUpdate request);
}
