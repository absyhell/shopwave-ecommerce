package com.ecommerce.dto.response;
import com.ecommerce.enums.OrderStatus;
import com.ecommerce.enums.PaymentMethod;
import com.ecommerce.enums.PaymentStatus;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class OrderResponse {
    @Data @Builder
    public static class Summary {
        private Long id;
        private String orderNumber;
        private OrderStatus status;
        private PaymentStatus paymentStatus;
        private BigDecimal totalAmount;
        private int itemCount;
        private String primaryImageUrl;
        private LocalDateTime createdAt;
        private LocalDateTime estimatedDelivery;
    }

    @Data @Builder
    public static class Detail {
        private Long id;
        private String orderNumber;
        private OrderStatus status;
        private PaymentStatus paymentStatus;
        private PaymentMethod paymentMethod;
        private BigDecimal subtotal;
        private BigDecimal discountAmount;
        private BigDecimal shippingAmount;
        private BigDecimal taxAmount;
        private BigDecimal totalAmount;
        private String couponCode;
        private String trackingNumber;
        private String notes;
        private ShippingAddressDto shippingAddress;
        private List<OrderItemDto> items;
        private LocalDateTime createdAt;
        private LocalDateTime estimatedDelivery;
        private LocalDateTime deliveredAt;
    }

    @Data @Builder
    public static class ShippingAddressDto {
        private String fullName;
        private String phone;
        private String addressLine1;
        private String addressLine2;
        private String city;
        private String state;
        private String postalCode;
        private String country;
    }

    @Data @Builder
    public static class OrderItemDto {
        private Long id;
        private Long productId;
        private String productName;
        private String productImageUrl;
        private String productSku;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal totalPrice;
    }
}
