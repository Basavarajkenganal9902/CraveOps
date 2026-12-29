package com.craveops.dto;

import java.math.BigDecimal;
import java.util.List;

public record AdminDashboardResponse(
        long totalCustomers,
        long totalRestaurants,
        long activeRestaurants,
        long totalOrders,
        BigDecimal totalRevenue,
        List<UserResponse> recentRegistrations,
        List<OrderResponse> recentOrders,
        List<OwnerDashboardResponse.DailyStat> dailyStats
) {
}
