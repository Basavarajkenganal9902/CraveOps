package com.craveops.dto;

import com.craveops.entity.Restaurant;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record RestaurantResponse(
        Long id,
        Long ownerId,
        String ownerName,
        String name,
        String slug,
        String description,
        String cuisineType,
        String imageUrl,
        String address,
        String city,
        String phone,
        BigDecimal rating,
        Integer deliveryTimeMin,
        Integer deliveryTimeMax,
        BigDecimal minOrderAmount,
        BigDecimal deliveryFee,
        boolean isAvailable,
        boolean isActive,
        LocalDateTime createdAt
) {
    public static RestaurantResponse from(Restaurant r) {
        return new RestaurantResponse(
                r.getId(),
                r.getOwner() != null ? r.getOwner().getId() : null,
                r.getOwner() != null ? r.getOwner().getFullName() : null,
                r.getName(),
                r.getSlug(),
                r.getDescription(),
                r.getCuisineType(),
                r.getImageUrl(),
                r.getAddress(),
                r.getCity(),
                r.getPhone(),
                r.getRating(),
                r.getDeliveryTimeMin(),
                r.getDeliveryTimeMax(),
                r.getMinOrderAmount(),
                r.getDeliveryFee(),
                Boolean.TRUE.equals(r.getIsAvailable()),
                Boolean.TRUE.equals(r.getIsActive()),
                r.getCreatedAt()
        );
    }
}
