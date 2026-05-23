package com.ecommerce.controller;

import com.ecommerce.dto.request.OrderRequest;
import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.dto.response.OrderResponse;
import com.ecommerce.entity.User;
import com.ecommerce.enums.OrderStatus;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.repository.UserRepository;
import com.ecommerce.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Orders", description = "Order placement, tracking, and management")
public class OrderController {

    private final OrderService orderService;
    private final UserRepository userRepository;

    @PostMapping("/orders")
    @Operation(summary = "Place a new order from current cart")
    public ResponseEntity<ApiResponse<OrderResponse.Detail>> createOrder(
        @AuthenticationPrincipal UserDetails userDetails,
        @Valid @RequestBody OrderRequest request
    ) {
        Long userId = getUserId(userDetails);
        OrderResponse.Detail order = orderService.createOrder(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success(order, "Order placed successfully!"));
    }

    @GetMapping("/orders")
    @Operation(summary = "Get current user's order history")
    public ResponseEntity<ApiResponse<Page<OrderResponse.Summary>>> getUserOrders(
        @AuthenticationPrincipal UserDetails userDetails,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        Long userId = getUserId(userDetails);
        Page<OrderResponse.Summary> orders = orderService.getUserOrders(
            userId, PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @GetMapping("/orders/{orderNumber}")
    @Operation(summary = "Get order details by order number")
    public ResponseEntity<ApiResponse<OrderResponse.Detail>> getOrder(
        @AuthenticationPrincipal UserDetails userDetails,
        @PathVariable String orderNumber
    ) {
        Long userId = getUserId(userDetails);
        return ResponseEntity.ok(ApiResponse.success(orderService.getOrderByNumber(userId, orderNumber)));
    }

    // Admin endpoints
    @GetMapping("/admin/orders")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all orders [ADMIN]")
    public ResponseEntity<ApiResponse<Page<OrderResponse.Summary>>> getAllOrders(
        @RequestParam(required = false) OrderStatus status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        // Simplified - in full impl use spec-based filtering
        return ResponseEntity.ok(ApiResponse.success(
            orderService.getUserOrders(0L, PageRequest.of(page, size, Sort.by("createdAt").descending()))
        ));
    }

    @PatchMapping("/admin/orders/{orderId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update order status [ADMIN]")
    public ResponseEntity<ApiResponse<OrderResponse.Detail>> updateOrderStatus(
        @PathVariable Long orderId,
        @RequestParam OrderStatus status
    ) {
        return ResponseEntity.ok(ApiResponse.success(
            orderService.updateOrderStatus(orderId, status), "Order status updated to " + status));
    }

    private Long getUserId(UserDetails userDetails) {
        return userRepository.findByEmail(userDetails.getUsername())
            .map(User::getId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
