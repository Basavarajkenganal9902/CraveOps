package com.craveops.dto;

import com.craveops.entity.MenuItem;

import java.math.BigDecimal;

public record MenuItemResponse(
        Long id,
        Long restaurantId,
        String restaurantName,
        boolean restaurantAvailable,
        Long categoryId,
        String categoryName,
        String name,
        String description,
        BigDecimal price,
        String imageUrl,
        boolean isVegetarian,
        boolean isPopular,
        boolean isAvailable
) {
    public static MenuItemResponse from(MenuItem m) {
        return new MenuItemResponse(
                m.getId(),
                m.getRestaurant().getId(),
                m.getRestaurant().getName(),
                Boolean.TRUE.equals(m.getRestaurant().getIsAvailable()) && Boolean.TRUE.equals(m.getRestaurant().getIsActive()),
                m.getCategory().getId(),
                m.getCategory().getName(),
                m.getName(),
                m.getDescription(),
                m.getPrice(),
                m.getImageUrl(),
                Boolean.TRUE.equals(m.getIsVegetarian()),
                Boolean.TRUE.equals(m.getIsPopular()),
                Boolean.TRUE.equals(m.getIsAvailable())
        );
    }
}
