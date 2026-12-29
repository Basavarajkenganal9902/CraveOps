package com.craveops.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record RestaurantRequest(
        @NotBlank(message = "Restaurant name is required")
        @Size(min = 2, max = 140)
        String name,

        @Size(max = 1500)
        String description,

        @NotBlank(message = "Cuisine type is required")
        @Size(max = 80)
        String cuisineType,

        @Size(max = 500)
        String imageUrl,

        @NotBlank(message = "Address is required")
        @Size(max = 255)
        String address,

        @NotBlank(message = "City is required")
        @Size(max = 100)
        String city,

        @Size(max = 30)
        String phone,

        @NotNull(message = "Minimum delivery time is required")
        @Min(5) @Max(180)
        Integer deliveryTimeMin,

        @NotNull(message = "Maximum delivery time is required")
        @Min(10) @Max(240)
        Integer deliveryTimeMax,

        @NotNull(message = "Minimum order amount is required")
        @DecimalMin("0.00") @DecimalMax("500.00")
        BigDecimal minOrderAmount,

        @NotNull(message = "Delivery fee is required")
        @DecimalMin("0.00") @DecimalMax("50.00")
        BigDecimal deliveryFee,

        Boolean isAvailable
) {
}
