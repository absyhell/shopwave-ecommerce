package com.ecommerce.dto.response;

import com.ecommerce.enums.Role;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

public class AuthResponse {

    @Data
    @Builder
    public static class Login {
        private String accessToken;
        private String refreshToken;
        private String tokenType;
        private long expiresIn;
        private UserInfo user;
    }

    @Data
    @Builder
    public static class UserInfo {
        private Long id;
        private String firstName;
        private String lastName;
        private String email;
        private String phone;
        private String avatarUrl;
        private Role role;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    public static class TokenRefresh {
        private String accessToken;
        private String tokenType;
        private long expiresIn;
    }
}
