package com.ecommerce.service;

import com.ecommerce.dto.response.AnalyticsResponse;
import com.ecommerce.repository.OrderRepository;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Cacheable(value = "analytics", key = "'dashboard'")
    @Transactional(readOnly = true)
    public AnalyticsResponse getDashboardAnalytics() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfMonth = now.withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
        LocalDateTime thirtyDaysAgo = now.minusDays(30);

        BigDecimal totalRevenue = orderRepository.calculateTotalRevenue();
        BigDecimal revenueThisMonth = orderRepository.calculateRevenueBetween(startOfMonth, now);
        Long totalOrders = orderRepository.count();
        Long ordersThisMonth = orderRepository.countOrdersBetween(startOfMonth, now);
        Long totalUsers = userRepository.countUsers();
        Long newUsersThisMonth = userRepository.count() - userRepository.countUsers(); // simplified

        BigDecimal safeRevenue = totalRevenue != null ? totalRevenue : BigDecimal.ZERO;
        BigDecimal safeMonthRevenue = revenueThisMonth != null ? revenueThisMonth : BigDecimal.ZERO;

        List<Object[]> rawDailyRevenue = orderRepository.findDailyRevenue(thirtyDaysAgo);
        List<AnalyticsResponse.DailyRevenue> dailyRevenue = rawDailyRevenue.stream()
            .map(row -> AnalyticsResponse.DailyRevenue.builder()
                .date(row[0].toString())
                .revenue(row[1] != null ? (BigDecimal) row[1] : BigDecimal.ZERO)
                .orderCount(row[2] != null ? ((Number) row[2]).longValue() : 0L)
                .build())
            .toList();

        List<Object[]> rawTopProducts = orderRepository.findTopSellingProducts(PageRequest.of(0, 5));
        List<AnalyticsResponse.TopProduct> topProducts = rawTopProducts.stream()
            .map(row -> AnalyticsResponse.TopProduct.builder()
                .name(row[0].toString())
                .sold(row[1] != null ? ((Number) row[1]).longValue() : 0L)
                .revenue(row[2] != null ? (BigDecimal) row[2] : BigDecimal.ZERO)
                .build())
            .toList();

        return AnalyticsResponse.builder()
            .totalRevenue(safeRevenue)
            .revenueThisMonth(safeMonthRevenue)
            .totalOrders(totalOrders)
            .ordersThisMonth(ordersThisMonth)
            .totalUsers(totalUsers)
            .newUsersThisMonth(newUsersThisMonth)
            .totalProducts(productRepository.countActiveProducts())
            .lowStockProducts(productRepository.countLowStockProducts())
            .outOfStockProducts(productRepository.countOutOfStockProducts())
            .dailyRevenue(dailyRevenue)
            .topProducts(topProducts)
            .build();
    }
}
