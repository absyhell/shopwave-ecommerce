package com.ecommerce.service.impl;

import com.ecommerce.dto.request.ProductRequest;
import com.ecommerce.dto.response.ProductResponse;
import com.ecommerce.entity.Category;
import com.ecommerce.entity.Product;
import com.ecommerce.entity.ProductImage;
import com.ecommerce.exception.BusinessException;
import com.ecommerce.exception.DuplicateResourceException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.repository.CategoryRepository;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.service.CloudinaryService;
import com.ecommerce.service.ProductService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final CloudinaryService cloudinaryService;

    @Override
    @Cacheable(value = "products", key = "#pageable.pageNumber + '-' + #pageable.pageSize + '-' + #pageable.sort")
    @Transactional(readOnly = true)
    public Page<ProductResponse.Summary> getAllProducts(Pageable pageable) {
        return productRepository.findByActiveTrue(pageable).map(this::toSummary);
    }

    @Override
    @Cacheable(value = "product-details", key = "#slug")
    @Transactional(readOnly = true)
    public ProductResponse.Detail getProductBySlug(String slug) {
        Product product = productRepository.findBySlug(slug)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + slug));
        return toDetail(product);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponse.Detail getProductById(Long id) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product", id));
        return toDetail(product);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse.Summary> searchProducts(
        String keyword, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice,
        String brand, Boolean inStock, int page, int size, String sortBy, String sortDir
    ) {
        Sort sort = sortDir.equalsIgnoreCase("desc")
            ? Sort.by(sortBy).descending()
            : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);

        return productRepository.searchProducts(keyword, categoryId, minPrice, maxPrice, brand, inStock, pageable)
            .map(this::toSummary);
    }

    @Override
    @Cacheable(value = "featured-products")
    @Transactional(readOnly = true)
    public List<ProductResponse.Summary> getFeaturedProducts() {
        return productRepository.findByFeaturedTrueAndActiveTrue()
            .stream().map(this::toSummary).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse.Summary> getBestSellers(int limit) {
        return productRepository.findBestSellers(PageRequest.of(0, limit))
            .stream().map(this::toSummary).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse.Summary> getNewArrivals(int limit) {
        return productRepository.findNewArrivals(PageRequest.of(0, limit))
            .stream().map(this::toSummary).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse.Summary> getProductsByCategory(Long categoryId, Pageable pageable) {
        categoryRepository.findById(categoryId)
            .orElseThrow(() -> new ResourceNotFoundException("Category", categoryId));
        return productRepository.findByCategoryIdAndActiveTrue(categoryId, pageable).map(this::toSummary);
    }

    @Override
    @Transactional(readOnly = true)
    public List<String> getAllBrands() {
        return productRepository.findAllBrands();
    }

    @Override
    @Transactional
    @CacheEvict(value = {"products", "featured-products"}, allEntries = true)
    public ProductResponse.Detail createProduct(ProductRequest.Create request) {
        Category category = categoryRepository.findById(request.getCategoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Category", request.getCategoryId()));

        if (request.getSku() != null && productRepository.existsBySku(request.getSku())) {
            throw new DuplicateResourceException("Product with SKU '" + request.getSku() + "' already exists");
        }

        String slug = generateUniqueSlug(request.getName());

        Product product = Product.builder()
            .name(request.getName())
            .slug(slug)
            .description(request.getDescription())
            .shortDescription(request.getShortDescription())
            .price(request.getPrice())
            .comparePrice(request.getComparePrice())
            .costPrice(request.getCostPrice())
            .stockQuantity(request.getStockQuantity())
            .lowStockThreshold(request.getLowStockThreshold() != null ? request.getLowStockThreshold() : 10)
            .sku(request.getSku())
            .brand(request.getBrand())
            .weight(request.getWeight())
            .featured(request.isFeatured())
            .digital(request.isDigital())
            .category(category)
            .build();

        Product saved = productRepository.save(product);
        log.info("Product created: {}", saved.getName());
        return toDetail(saved);
    }

    @Override
    @Transactional
    @CacheEvict(value = {"products", "product-details", "featured-products"}, allEntries = true)
    public ProductResponse.Detail updateProduct(Long id, ProductRequest.Update request) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product", id));

        if (request.getName() != null) product.setName(request.getName());
        if (request.getDescription() != null) product.setDescription(request.getDescription());
        if (request.getShortDescription() != null) product.setShortDescription(request.getShortDescription());
        if (request.getPrice() != null) product.setPrice(request.getPrice());
        if (request.getComparePrice() != null) product.setComparePrice(request.getComparePrice());
        if (request.getCostPrice() != null) product.setCostPrice(request.getCostPrice());
        if (request.getStockQuantity() != null) product.setStockQuantity(request.getStockQuantity());
        if (request.getLowStockThreshold() != null) product.setLowStockThreshold(request.getLowStockThreshold());
        if (request.getSku() != null) product.setSku(request.getSku());
        if (request.getBrand() != null) product.setBrand(request.getBrand());
        if (request.getWeight() != null) product.setWeight(request.getWeight());
        if (request.getFeatured() != null) product.setFeatured(request.getFeatured());
        if (request.getActive() != null) product.setActive(request.getActive());
        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", request.getCategoryId()));
            product.setCategory(category);
        }

        Product updated = productRepository.save(product);
        log.info("Product updated: {}", updated.getId());
        return toDetail(updated);
    }

    @Override
    @Transactional
    @CacheEvict(value = {"products", "product-details", "featured-products"}, allEntries = true)
    public ProductResponse.ImageResponse uploadProductImage(Long productId, MultipartFile file, boolean primary) {
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new ResourceNotFoundException("Product", productId));

        CloudinaryService.UploadResult result = cloudinaryService.uploadImage(file, "products/" + productId);

        if (primary) {
            product.getImages().forEach(img -> img.setPrimary(false));
        }

        ProductImage image = ProductImage.builder()
            .imageUrl(result.url())
            .publicId(result.publicId())
            .altText(product.getName())
            .sortOrder(product.getImages().size())
            .primary(primary || product.getImages().isEmpty())
            .product(product)
            .build();

        product.getImages().add(image);
        productRepository.save(product);

        return ProductResponse.ImageResponse.builder()
            .id(image.getId())
            .imageUrl(image.getImageUrl())
            .altText(image.getAltText())
            .sortOrder(image.getSortOrder())
            .primary(image.isPrimary())
            .build();
    }

    @Override
    @Transactional
    @CacheEvict(value = {"products", "product-details", "featured-products"}, allEntries = true)
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product", id));

        // Soft delete by deactivating
        product.setActive(false);
        productRepository.save(product);
        log.info("Product deactivated: {}", id);
    }

    @Override
    @Transactional
    @CacheEvict(value = {"products", "product-details"}, allEntries = true)
    public void updateStock(Long id, ProductRequest.StockUpdate request) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product", id));

        switch (request.getOperation()) {
            case "ADD" -> product.setStockQuantity(product.getStockQuantity() + request.getQuantity());
            case "SUBTRACT" -> {
                int newStock = product.getStockQuantity() - request.getQuantity();
                if (newStock < 0) throw new BusinessException("Cannot reduce stock below 0");
                product.setStockQuantity(newStock);
            }
            case "SET" -> {
                if (request.getQuantity() < 0) throw new BusinessException("Stock cannot be negative");
                product.setStockQuantity(request.getQuantity());
            }
            default -> throw new BusinessException("Invalid stock operation: " + request.getOperation());
        }
        productRepository.save(product);
    }

    // Private mapping methods
    private ProductResponse.Summary toSummary(Product p) {
        String primaryImage = p.getImages().stream()
            .filter(ProductImage::isPrimary).findFirst()
            .or(() -> p.getImages().stream().findFirst())
            .map(ProductImage::getImageUrl).orElse(null);

        return ProductResponse.Summary.builder()
            .id(p.getId()).name(p.getName()).slug(p.getSlug())
            .shortDescription(p.getShortDescription())
            .price(p.getPrice()).comparePrice(p.getComparePrice())
            .discountPercentage(p.getDiscountPercentage())
            .primaryImageUrl(primaryImage).brand(p.getBrand())
            .stockQuantity(p.getStockQuantity()).inStock(p.isInStock())
            .featured(p.isFeatured()).averageRating(p.getAverageRating())
            .reviewCount(p.getReviewCount()).soldCount(p.getSoldCount())
            .categoryName(p.getCategory().getName()).createdAt(p.getCreatedAt())
            .build();
    }

    private ProductResponse.Detail toDetail(Product p) {
        List<ProductResponse.ImageResponse> images = p.getImages().stream()
            .map(img -> ProductResponse.ImageResponse.builder()
                .id(img.getId()).imageUrl(img.getImageUrl()).altText(img.getAltText())
                .sortOrder(img.getSortOrder()).primary(img.isPrimary()).build())
            .toList();

        CategoryResponse.Summary cat = CategoryResponse.Summary.builder()
            .id(p.getCategory().getId()).name(p.getCategory().getName())
            .slug(p.getCategory().getSlug()).build();

        return ProductResponse.Detail.builder()
            .id(p.getId()).name(p.getName()).slug(p.getSlug())
            .description(p.getDescription()).shortDescription(p.getShortDescription())
            .price(p.getPrice()).comparePrice(p.getComparePrice()).costPrice(p.getCostPrice())
            .discountPercentage(p.getDiscountPercentage())
            .stockQuantity(p.getStockQuantity()).lowStockThreshold(p.getLowStockThreshold())
            .inStock(p.isInStock()).lowStock(p.isLowStock()).sku(p.getSku()).brand(p.getBrand())
            .weight(p.getWeight()).featured(p.isFeatured()).digital(p.isDigital()).active(p.isActive())
            .averageRating(p.getAverageRating()).reviewCount(p.getReviewCount()).soldCount(p.getSoldCount())
            .category(cat).images(images).createdAt(p.getCreatedAt()).updatedAt(p.getUpdatedAt())
            .build();
    }

    private String generateUniqueSlug(String name) {
        String baseSlug = toSlug(name);
        String slug = baseSlug;
        int counter = 1;
        while (productRepository.existsBySlug(slug)) {
            slug = baseSlug + "-" + counter++;
        }
        return slug;
    }

    private static final Pattern NONLATIN = Pattern.compile("[^\\w-]");
    private static final Pattern WHITESPACE = Pattern.compile("\\s+");

    private String toSlug(String input) {
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD);
        String slug = NONLATIN.matcher(WHITESPACE.matcher(normalized).replaceAll("-")).replaceAll("");
        return slug.toLowerCase(Locale.ENGLISH).replaceAll("-+", "-").replaceAll("^-|-$", "");
    }
}

// Import fix - add to file
class CategoryResponse {
    @lombok.Data @lombok.Builder
    static class Summary {
        private Long id; private String name; private String slug;
    }
}
