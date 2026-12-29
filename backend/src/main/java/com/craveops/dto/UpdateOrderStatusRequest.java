package com.craveops.dto;

import com.craveops.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateOrderStatusRequest(
        @NotNull(message = "Order status is required")
        OrderStatus status,

        @Size(max = 300, message = "Rejection reason cannot exceed 300 characters")
        String rejectionReason
) {
}
