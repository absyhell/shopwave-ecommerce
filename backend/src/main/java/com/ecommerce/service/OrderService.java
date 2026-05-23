package com.ecommerce.service;

import com.ecommerce.dto.request.OrderRequest;
import com.ecommerce.dto.response.OrderResponse;
import com.ecommerce.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface OrderService {
    OrderResponse.Detail createOrder(Long userId, OrderRequest request);
    Page<OrderResponse.Summary> getUserOrders(Long userId, Pageable pageable);
    OrderResponse.Detail getOrderByNumber(Long userId, String orderNumber);
    OrderResponse.Detail updateOrderStatus(Long orderId, OrderStatus status);
    void markOrderPaid(String paymentIntentId, String orderNumber);
}
