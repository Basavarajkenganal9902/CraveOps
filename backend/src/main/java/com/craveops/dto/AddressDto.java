package com.craveops.dto;

import com.craveops.entity.Address;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AddressDto(
        Long id,
        @NotBlank(message = "Label is required") @Size(max = 60) String label,
        @NotBlank(message = "Recipient name is required") @Size(max = 120) String recipientName,
        @Size(max = 30) String phone,
        @NotBlank(message = "Street address is required") @Size(max = 255) String addressLine1,
        @Size(max = 255) String addressLine2,
        @NotBlank(message = "City is required") @Size(max = 100) String city,
        @Size(max = 100) String state,
        @Size(max = 30) String postalCode,
        @Size(max = 300) String deliveryInstructions,
        Boolean isDefault
) {
    public static AddressDto from(Address a) {
        return new AddressDto(
                a.getId(),
                a.getLabel(),
                a.getRecipientName(),
                a.getPhone(),
                a.getAddressLine1(),
                a.getAddressLine2(),
                a.getCity(),
                a.getState(),
                a.getPostalCode(),
                a.getDeliveryInstructions(),
                Boolean.TRUE.equals(a.getIsDefault())
        );
    }
}
