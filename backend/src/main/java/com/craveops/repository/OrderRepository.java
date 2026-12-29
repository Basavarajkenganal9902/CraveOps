package com.craveops.repository;

import com.craveops.entity.Order;
import com.craveops.entity.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    @Query("""
        SELECT o FROM Order o
        JOIN FETCH o.restaurant r
        JOIN FETCH o.customer c
        LEFT JOIN FETCH o.items i
        WHERE o.id = :id
    """)
    Optional<Order> findByIdWithDetails(@Param("id") Long id);

    List<Order> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

    List<Order> findByRestaurantIdOrderByCreatedAtDesc(Long restaurantId);

    List<Order> findTop10ByRestaurantIdOrderByCreatedAtDesc(Long restaurantId);

    Page<Order> findAllByOrderByCreatedAtDesc(Pageable pageable);

    long countByRestaurantId(Long restaurantId);

    long countByRestaurantIdAndCreatedAtAfter(Long restaurantId, LocalDateTime since);

    long countByRestaurantIdAndStatusIn(Long restaurantId, List<OrderStatus> statuses);

    @Query("""
        SELECT COALESCE(SUM(o.totalAmount), 0)
        FROM Order o
        WHERE o.restaurant.id = :restaurantId
          AND o.status NOT IN ('REJECTED', 'CANCELLED')
    """)
    BigDecimal sumSalesByRestaurantId(@Param("restaurantId") Long restaurantId);

    @Query("""
        SELECT COALESCE(SUM(o.totalAmount), 0)
        FROM Order o
        WHERE o.status NOT IN ('REJECTED', 'CANCELLED')
    """)
    BigDecimal sumTotalRevenue();

    List<Order> findByRestaurantIdAndCreatedAtAfterOrderByCreatedAtAsc(Long restaurantId, LocalDateTime since);

    List<Order> findByCreatedAtAfterOrderByCreatedAtAsc(LocalDateTime since);
}
