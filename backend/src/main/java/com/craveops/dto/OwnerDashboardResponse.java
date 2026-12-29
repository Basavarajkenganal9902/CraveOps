package com.craveops.dto;

import java.math.BigDecimal;
import java.util.List;

public record OwnerDashboardResponse(
        boolean hasRestaurant,
        RestaurantResponse restaurant,
        long totalOrders,
        long todayOrders,
        long totalMenuItems,
        BigDecimal totalSales,
        long pendingOrders,
        List<OrderResponse> recentOrders,
        List<DailyStat> dailyStats
) {
    public record DailyStat(
            String date,
            long orders,
            BigDecimal revenue
    ) {
    }
}
