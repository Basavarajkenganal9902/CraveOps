package com.craveops.dto;

import com.craveops.entity.Order;
import com.craveops.entity.OrderItem;
import com.craveops.entity.OrderStatus;
import com.craveops.entity.PaymentMethod;
import com.craveops.entity.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        String orderNumber,
        Long customerId,
        String customerName,
        String customerEmail,
        Long restaurantId,
        String restaurantName,
        String restaurantImageUrl,
        OrderStatus status,
        PaymentMethod paymentMethod,
        PaymentStatus paymentStatus,
        BigDecimal subtotal,
        BigDecimal deliveryFee,
        BigDecimal taxAmount,
        BigDecimal totalAmount,
        String deliveryAddress,
        String deliveryCity,
        String deliveryPostalCode,
        String deliveryPhone,
        String customerNotes,
        String rejectionReason,
        List<OrderItemResponse> items,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public record OrderItemResponse(
            Long id,
            Long menuItemId,
            String itemName,
            BigDecimal unitPrice,
            Integer quantity,
            BigDecimal lineTotal
    ) {
        public static OrderItemResponse from(OrderItem item) {
            return new OrderItemResponse(
                    item.getId(),
                    item.getMenuItem() != null ? item.getMenuItem().getId() : null,
                    item.getItemName(),
                    item.getUnitPrice(),
                    item.getQuantity(),
                    item.getLineTotal()
            );
        }
    }

    public static OrderResponse from(Order o) {
        return new OrderResponse(
                o.getId(),
                o.getOrderNumber(),
                o.getCustomer().getId(),
                o.getCustomer().getFullName(),
                o.getCustomer().getEmail(),
                o.getRestaurant().getId(),
                o.getRestaurant().getName(),
                o.getRestaurant().getImageUrl(),
                o.getStatus(),
                o.getPaymentMethod(),
                o.getPaymentStatus(),
                o.getSubtotal(),
                o.getDeliveryFee(),
                o.getTaxAmount(),
                o.getTotalAmount(),
                o.getDeliveryAddress(),
                o.getDeliveryCity(),
                o.getDeliveryPostalCode(),
                o.getDeliveryPhone(),
                o.getCustomerNotes(),
                o.getRejectionReason(),
                o.getItems().stream().map(OrderItemResponse::from).toList(),
                o.getCreatedAt(),
                o.getUpdatedAt()
        );
    }
}
