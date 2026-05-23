package com.ecommerce.dto.response;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data @Builder
public class AnalyticsResponse {
    private BigDecimal totalRevenue;
    private BigDecimal revenueThisMonth;
    private Long totalOrders;
    private Long ordersThisMonth;
    private Long totalUsers;
    private Long newUsersThisMonth;
    private Long totalProducts;
    private Long lowStockProducts;
    private Long outOfStockProducts;
    private List<DailyRevenue> dailyRevenue;
    private List<TopProduct> topProducts;

    @Data @Builder
    public static class DailyRevenue {
        private String date;
        private BigDecimal revenue;
        private Long orderCount;
    }

    @Data @Builder
    public static class TopProduct {
        private String name;
        private Long sold;
        private BigDecimal revenue;
    }
}
