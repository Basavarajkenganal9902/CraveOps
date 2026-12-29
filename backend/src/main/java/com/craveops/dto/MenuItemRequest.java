package com.craveops.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record MenuItemRequest(
        Long categoryId,

        @Size(max = 80)
        String categoryName,

        @NotBlank(message = "Dish name is required")
        @Size(min = 2, max = 140)
        String name,

        @Size(max = 1000)
        String description,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.50", message = "Price must be at least 0.50")
        @DecimalMax(value = "1000.00", message = "Price cannot exceed 1000.00")
        BigDecimal price,

        @Size(max = 500)
        String imageUrl,

        Boolean isVegetarian,
        Boolean isPopular,
        Boolean isAvailable
) {
}
