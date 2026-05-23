package com.ecommerce.service;
import com.ecommerce.dto.request.CartRequest;
import com.ecommerce.dto.response.CartResponse;

public interface CartService {
    CartResponse getCart(Long userId);
    CartResponse addItem(Long userId, CartRequest request);
    CartResponse updateItem(Long userId, Long itemId, Integer quantity);
    CartResponse removeItem(Long userId, Long itemId);
    void clearCart(Long userId);
}
