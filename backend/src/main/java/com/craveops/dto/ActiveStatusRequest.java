package com.craveops.dto;

import jakarta.validation.constraints.NotNull;

public record ActiveStatusRequest(
        @NotNull(message = "Active flag is required")
        Boolean active
) {
}
