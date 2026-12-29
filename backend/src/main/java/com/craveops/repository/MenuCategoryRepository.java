package com.craveops.repository;

import com.craveops.entity.MenuCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MenuCategoryRepository extends JpaRepository<MenuCategory, Long> {
    List<MenuCategory> findByRestaurantIdOrderByDisplayOrderAscNameAsc(Long restaurantId);
    Optional<MenuCategory> findByIdAndRestaurantId(Long id, Long restaurantId);
    Optional<MenuCategory> findByRestaurantIdAndNameIgnoreCase(Long restaurantId, String name);
}
