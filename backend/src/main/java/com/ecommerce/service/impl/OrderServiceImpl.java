package com.ecommerce.service.impl;

import com.ecommerce.dto.request.OrderRequest;
import com.ecommerce.dto.response.OrderResponse;
import com.ecommerce.entity.*;
import com.ecommerce.enums.OrderStatus;
import com.ecommerce.enums.PaymentStatus;
import com.ecommerce.exception.BusinessException;
import com.ecommerce.exception.InsufficientStockException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.repository.*;
import com.ecommerce.service.EmailService;
import com.ecommerce.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final ProductRepository productRepository;
    private final CouponRepository couponRepository;
    private final EmailService emailService;

    @Override
    @Transactional
    public OrderResponse.Detail createOrder(Long userId, OrderRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        Cart cart = cartRepository.findByUserIdWithItems(userId)
            .orElseThrow(() -> new BusinessException("Your cart is empty"));

        if (cart.getItems().isEmpty()) {
            throw new BusinessException("Cannot place order with empty cart");
        }

        Address address = addressRepository.findById(request.getAddressId())
            .orElseThrow(() -> new ResourceNotFoundException("Address", request.getAddressId()));

        if (!address.getUser().getId().equals(userId)) {
            throw new BusinessException("Address does not belong to this user");
        }

        // Validate stock and calculate subtotal
        BigDecimal subtotal = BigDecimal.ZERO;
        for (CartItem item : cart.getItems()) {
            Product product = item.getProduct();
            if (!product.isActive()) {
                throw new BusinessException("Product '" + product.getName() + "' is no longer available");
            }
            if (product.getStockQuantity() < item.getQuantity()) {
                throw new InsufficientStockException(product.getName(), item.getQuantity(), product.getStockQuantity());
            }
            subtotal = subtotal.add(product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
        }

        // Apply coupon
        BigDecimal discountAmount = BigDecimal.ZERO;
        String appliedCoupon = null;
        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            Coupon coupon = couponRepository.findByCodeIgnoreCase(request.getCouponCode())
                .orElseThrow(() -> new BusinessException("Invalid coupon code"));

            if (!coupon.isValid()) {
                throw new BusinessException("Coupon has expired or reached its usage limit");
            }
            if (coupon.getMinimumOrderAmount() != null && subtotal.compareTo(coupon.getMinimumOrderAmount()) < 0) {
                throw new BusinessException("Minimum order amount of " + coupon.getMinimumOrderAmount() + " required for this coupon");
            }

            discountAmount = coupon.calculateDiscount(subtotal);
            appliedCoupon = coupon.getCode();
            coupon.setUsageCount(coupon.getUsageCount() + 1);
            couponRepository.save(coupon);
        }

        BigDecimal shippingAmount = calculateShipping(subtotal.subtract(discountAmount));
        BigDecimal taxAmount = subtotal.subtract(discountAmount).multiply(BigDecimal.valueOf(0.18)); // 18% GST
        BigDecimal totalAmount = subtotal.subtract(discountAmount).add(shippingAmount).add(taxAmount);

        // Build order
        Order order = Order.builder()
            .orderNumber(generateOrderNumber())
            .user(user)
            .status(OrderStatus.PENDING)
            .paymentStatus(PaymentStatus.PENDING)
            .paymentMethod(request.getPaymentMethod())
            .subtotal(subtotal)
            .discountAmount(discountAmount)
            .shippingAmount(shippingAmount)
            .taxAmount(taxAmount)
            .totalAmount(totalAmount)
            .couponCode(appliedCoupon)
            .notes(request.getNotes())
            .shippingFullName(address.getFullName())
            .shippingPhone(address.getPhone())
            .shippingAddressLine1(address.getAddressLine1())
            .shippingAddressLine2(address.getAddressLine2())
            .shippingCity(address.getCity())
            .shippingState(address.getState())
            .shippingPostalCode(address.getPostalCode())
            .shippingCountry(address.getCountry())
            .estimatedDelivery(LocalDateTime.now().plusDays(5))
            .build();

        // Add order items and update stock
        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();
            String primaryImageUrl = product.getImages().stream()
                .filter(ProductImage::isPrimary).findFirst()
                .or(() -> product.getImages().stream().findFirst())
                .map(ProductImage::getImageUrl).orElse(null);

            OrderItem orderItem = OrderItem.builder()
                .order(order).product(product)
                .quantity(cartItem.getQuantity())
                .unitPrice(product.getPrice())
                .totalPrice(product.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity())))
                .productName(product.getName())
                .productImageUrl(primaryImageUrl)
                .productSku(product.getSku())
                .build();

            order.getItems().add(orderItem);

            // Deduct stock
            int updated = productRepository.decreaseStock(product.getId(), cartItem.getQuantity());
            if (updated == 0) {
                throw new InsufficientStockException(product.getName(), cartItem.getQuantity(), product.getStockQuantity());
            }
            productRepository.incrementSoldCount(product.getId(), cartItem.getQuantity());
        }

        Order savedOrder = orderRepository.save(order);

        // Clear cart
        cartItemRepository.deleteByCartId(cart.getId());

        // Send confirmation email asynchronously
        sendOrderConfirmationEmail(user, savedOrder);

        log.info("Order created: {} for user: {}", savedOrder.getOrderNumber(), user.getEmail());
        return toDetail(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponse.Summary> getUserOrders(Long userId, Pageable pageable) {
        return orderRepository.findByUserId(userId, pageable).map(this::toSummary);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse.Detail getOrderByNumber(Long userId, String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));
        if (!order.getUser().getId().equals(userId)) {
            throw new BusinessException("Order does not belong to this user");
        }
        return toDetail(order);
    }

    @Override
    @Transactional
    public OrderResponse.Detail updateOrderStatus(Long orderId, OrderStatus status) {
        Order order = orderRepository.findByIdWithItems(orderId)
            .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));

        validateStatusTransition(order.getStatus(), status);
        order.setStatus(status);

        if (status == OrderStatus.DELIVERED) {
            order.setDeliveredAt(LocalDateTime.now());
        }

        if (status == OrderStatus.CANCELLED) {
            // Restore stock
            for (OrderItem item : order.getItems()) {
                productRepository.increaseStock(item.getProduct().getId(), item.getQuantity());
                productRepository.incrementSoldCount(item.getProduct().getId(), -item.getQuantity());
            }
        }

        Order updated = orderRepository.save(order);
        log.info("Order {} status updated to {}", order.getOrderNumber(), status);
        return toDetail(updated);
    }

    @Override
    @Transactional
    public void markOrderPaid(String paymentIntentId, String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));
        order.setPaymentStatus(PaymentStatus.PAID);
        order.setPaymentIntentId(paymentIntentId);
        order.setStatus(OrderStatus.CONFIRMED);
        orderRepository.save(order);
        log.info("Order {} marked as paid", orderNumber);
    }

    private BigDecimal calculateShipping(BigDecimal orderTotal) {
        // Free shipping above 999
        return orderTotal.compareTo(BigDecimal.valueOf(999)) >= 0
            ? BigDecimal.ZERO
            : BigDecimal.valueOf(49);
    }

    private String generateOrderNumber() {
        return "SW-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    private void validateStatusTransition(OrderStatus current, OrderStatus next) {
        boolean valid = switch (current) {
            case PENDING -> next == OrderStatus.CONFIRMED || next == OrderStatus.CANCELLED;
            case CONFIRMED -> next == OrderStatus.PROCESSING || next == OrderStatus.CANCELLED;
            case PROCESSING -> next == OrderStatus.SHIPPED || next == OrderStatus.CANCELLED;
            case SHIPPED -> next == OrderStatus.DELIVERED || next == OrderStatus.RETURNED;
            case DELIVERED -> next == OrderStatus.RETURNED || next == OrderStatus.REFUNDED;
            default -> false;
        };
        if (!valid) {
            throw new BusinessException("Cannot transition from " + current + " to " + next);
        }
    }

    @Async
    protected void sendOrderConfirmationEmail(User user, Order order) {
        try {
            emailService.sendOrderConfirmation(user.getEmail(), user.getFirstName(), order);
        } catch (Exception e) {
            log.error("Failed to send order confirmation email: {}", e.getMessage());
        }
    }

    private OrderResponse.Summary toSummary(Order o) {
        String primaryImage = o.getItems().stream().findFirst()
            .map(OrderItem::getProductImageUrl).orElse(null);
        return OrderResponse.Summary.builder()
            .id(o.getId()).orderNumber(o.getOrderNumber()).status(o.getStatus())
            .paymentStatus(o.getPaymentStatus()).totalAmount(o.getTotalAmount())
            .itemCount(o.getItems().size()).primaryImageUrl(primaryImage)
            .createdAt(o.getCreatedAt()).estimatedDelivery(o.getEstimatedDelivery())
            .build();
    }

    private OrderResponse.Detail toDetail(Order o) {
        List<OrderResponse.OrderItemDto> items = o.getItems().stream()
            .map(item -> OrderResponse.OrderItemDto.builder()
                .id(item.getId()).productId(item.getProduct().getId())
                .productName(item.getProductName()).productImageUrl(item.getProductImageUrl())
                .productSku(item.getProductSku()).quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice()).totalPrice(item.getTotalPrice())
                .build()).toList();

        OrderResponse.ShippingAddressDto address = OrderResponse.ShippingAddressDto.builder()
            .fullName(o.getShippingFullName()).phone(o.getShippingPhone())
            .addressLine1(o.getShippingAddressLine1()).addressLine2(o.getShippingAddressLine2())
            .city(o.getShippingCity()).state(o.getShippingState())
            .postalCode(o.getShippingPostalCode()).country(o.getShippingCountry())
            .build();

        return OrderResponse.Detail.builder()
            .id(o.getId()).orderNumber(o.getOrderNumber()).status(o.getStatus())
            .paymentStatus(o.getPaymentStatus()).paymentMethod(o.getPaymentMethod())
            .subtotal(o.getSubtotal()).discountAmount(o.getDiscountAmount())
            .shippingAmount(o.getShippingAmount()).taxAmount(o.getTaxAmount())
            .totalAmount(o.getTotalAmount()).couponCode(o.getCouponCode())
            .trackingNumber(o.getTrackingNumber()).notes(o.getNotes())
            .shippingAddress(address).items(items).createdAt(o.getCreatedAt())
            .estimatedDelivery(o.getEstimatedDelivery()).deliveredAt(o.getDeliveredAt())
            .build();
    }
}
