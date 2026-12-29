package com.craveops.dto;

import com.craveops.entity.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

public record PlaceOrderRequest(
        @NotNull(message = "Restaurant ID is required")
        Long restaurantId,

        @NotEmpty(message = "Order must contain at least one item")
        @Valid
        List<OrderItemRequest> items,

        @NotBlank(message = "Delivery address is required")
        @Size(max = 500)
        String deliveryAddress,

        @NotBlank(message = "City is required")
        @Size(max = 100)
        String deliveryCity,

        @Size(max = 30)
        String deliveryPostalCode,

        @NotBlank(message = "Contact phone is required")
        @Size(max = 30)
        String deliveryPhone,

        @Size(max = 300)
        String customerNotes,

        @NotNull(message = "Payment method is required")
        PaymentMethod paymentMethod
) {
    public record OrderItemRequest(
            @NotNull(message = "Menu item ID is required")
            Long menuItemId,

            @NotNull(message = "Quantity is required")
            @Min(value = 1, message = "Quantity must be at least 1")
            @Max(value = 50, message = "Quantity cannot exceed 50 per item")
            Integer quantity
    ) {
    }
}
