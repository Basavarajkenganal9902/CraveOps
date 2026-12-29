package com.craveops.entity;

import java.util.Map;
import java.util.Set;

public enum OrderStatus {
    PLACED,
    ACCEPTED,
    PREPARING,
    READY,
    OUT_FOR_DELIVERY,
    DELIVERED,
    REJECTED,
    CANCELLED;

    private static final Map<OrderStatus, Set<OrderStatus>> ALLOWED_OWNER_TRANSITIONS = Map.of(
            PLACED, Set.of(ACCEPTED, REJECTED),
            ACCEPTED, Set.of(PREPARING, REJECTED),
            PREPARING, Set.of(READY),
            READY, Set.of(OUT_FOR_DELIVERY),
            OUT_FOR_DELIVERY, Set.of(DELIVERED),
            DELIVERED, Set.of(),
            REJECTED, Set.of(),
            CANCELLED, Set.of()
    );

    public boolean canTransitionTo(OrderStatus next) {
        return ALLOWED_OWNER_TRANSITIONS.getOrDefault(this, Set.of()).contains(next);
    }
}
