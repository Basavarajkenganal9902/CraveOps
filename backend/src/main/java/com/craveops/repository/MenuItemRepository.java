package com.craveops.repository;

import com.craveops.entity.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {

    @Query("""
        SELECT m FROM MenuItem m
        JOIN FETCH m.category c
        WHERE m.restaurant.id = :restaurantId
        ORDER BY c.displayOrder ASC, c.name ASC, m.name ASC
    """)
    List<MenuItem> findByRestaurantIdWithCategory(@Param("restaurantId") Long restaurantId);

    @Query("""
        SELECT m FROM MenuItem m
        JOIN FETCH m.restaurant r
        JOIN FETCH m.category c
        WHERE r.isActive = true
          AND r.isAvailable = true
          AND m.isAvailable = true
          AND m.isPopular = true
        ORDER BY r.rating DESC, m.id ASC
    """)
    List<MenuItem> findPopularDishes();

    @Query("""
        SELECT m FROM MenuItem m
        JOIN FETCH m.restaurant r
        JOIN FETCH m.category c
        WHERE r.isActive = true
          AND (:search IS NULL OR :search = ''
               OR LOWER(m.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(m.description) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY m.isPopular DESC, r.rating DESC, m.name ASC
    """)
    List<MenuItem> searchDishes(@Param("search") String search);

    long countByRestaurantId(Long restaurantId);
}
