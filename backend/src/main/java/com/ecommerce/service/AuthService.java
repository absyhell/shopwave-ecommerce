package com.ecommerce.service;

import com.ecommerce.dto.request.AuthRequest;
import com.ecommerce.dto.response.AuthResponse;

public interface AuthService {
    AuthResponse.Login register(AuthRequest.Register request);
    AuthResponse.Login login(AuthRequest.Login request);
    AuthResponse.TokenRefresh refreshToken(String refreshToken);
    void logout(String email);
    void changePassword(String email, AuthRequest.ChangePassword request);
}
