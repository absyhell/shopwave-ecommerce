package com.ecommerce.repository;

import com.ecommerce.entity.Order;
import com.ecommerce.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByOrderNumber(String orderNumber);
    Page<Order> findByUserId(Long userId, Pageable pageable);
    Page<Order> findByStatus(OrderStatus status, Pageable pageable);

    @Query("SELECT o FROM Order o JOIN FETCH o.items oi JOIN FETCH oi.product WHERE o.id = :orderId")
    Optional<Order> findByIdWithItems(Long orderId);

    @Query("SELECT SUM(o.totalAmount) FROM Order o WHERE o.paymentStatus = 'PAID'")
    BigDecimal calculateTotalRevenue();

    @Query("""
        SELECT SUM(o.totalAmount) FROM Order o
        WHERE o.paymentStatus = 'PAID'
        AND o.createdAt BETWEEN :startDate AND :endDate
        """)
    BigDecimal calculateRevenueBetween(LocalDateTime startDate, LocalDateTime endDate);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.createdAt BETWEEN :startDate AND :endDate")
    Long countOrdersBetween(LocalDateTime startDate, LocalDateTime endDate);

    @Query("""
        SELECT DATE(o.createdAt) as date, SUM(o.totalAmount) as revenue, COUNT(o) as orderCount
        FROM Order o
        WHERE o.paymentStatus = 'PAID'
        AND o.createdAt >= :startDate
        GROUP BY DATE(o.createdAt)
        ORDER BY DATE(o.createdAt)
        """)
    List<Object[]> findDailyRevenue(@Param("startDate") LocalDateTime startDate);

    @Query("""
        SELECT oi.product.name, SUM(oi.quantity) as totalSold, SUM(oi.totalPrice) as revenue
        FROM OrderItem oi
        JOIN oi.order o
        WHERE o.paymentStatus = 'PAID'
        GROUP BY oi.product.id, oi.product.name
        ORDER BY totalSold DESC
        """)
    List<Object[]> findTopSellingProducts(Pageable pageable);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.status = :status")
    Long countByStatus(OrderStatus status);

    @Query("SELECT COUNT(DISTINCT o.user.id) FROM Order o WHERE o.paymentStatus = 'PAID'")
    Long countPayingCustomers();
}
