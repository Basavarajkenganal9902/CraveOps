package com.craveops.service;

import com.craveops.dto.OrderResponse;
import com.craveops.dto.OwnerDashboardResponse;
import com.craveops.dto.RestaurantResponse;
import com.craveops.entity.Order;
import com.craveops.entity.OrderStatus;
import com.craveops.entity.Restaurant;
import com.craveops.repository.MenuItemRepository;
import com.craveops.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class DashboardService {

    private static final DateTimeFormatter LABEL_FMT = DateTimeFormatter.ofPattern("MMM dd");

    private final RestaurantService restaurantService;
    private final OrderRepository orderRepository;
    private final MenuItemRepository menuItemRepository;

    public DashboardService(
            RestaurantService restaurantService,
            OrderRepository orderRepository,
            MenuItemRepository menuItemRepository
    ) {
        this.restaurantService = restaurantService;
        this.orderRepository = orderRepository;
        this.menuItemRepository = menuItemRepository;
    }

    @Transactional(readOnly = true)
    public OwnerDashboardResponse getOwnerDashboard(Long ownerId) {
        Optional<Restaurant> opt = restaurantService.findOwnerRestaurant(ownerId);
        if (opt.isEmpty()) {
            return new OwnerDashboardResponse(false, null, 0, 0, 0, BigDecimal.ZERO, 0, List.of(), buildEmptyStats(7));
        }

        Restaurant r = opt.get();
        Long restaurantId = r.getId();
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();

        long totalOrders = orderRepository.countByRestaurantId(restaurantId);
        long todayOrders = orderRepository.countByRestaurantIdAndCreatedAtAfter(restaurantId, startOfDay);
        long totalMenuItems = menuItemRepository.countByRestaurantId(restaurantId);
        BigDecimal totalSales = orderRepository.sumSalesByRestaurantId(restaurantId);
        long pendingOrders = orderRepository.countByRestaurantIdAndStatusIn(
                restaurantId,
                List.of(OrderStatus.PLACED, OrderStatus.ACCEPTED, OrderStatus.PREPARING, OrderStatus.READY)
        );

        List<OrderResponse> recentOrders = orderRepository.findTop10ByRestaurantIdOrderByCreatedAtDesc(restaurantId)
                .stream()
                .map(OrderResponse::from)
                .toList();

        LocalDateTime sevenDaysAgo = LocalDate.now().minusDays(6).atStartOfDay();
        List<Order> recentRange = orderRepository.findByRestaurantIdAndCreatedAtAfterOrderByCreatedAtAsc(restaurantId, sevenDaysAgo);
        List<OwnerDashboardResponse.DailyStat> dailyStats = buildDailyStats(recentRange, 7);

        return new OwnerDashboardResponse(
                true,
                RestaurantResponse.from(r),
                totalOrders,
                todayOrders,
                totalMenuItems,
                totalSales != null ? totalSales : BigDecimal.ZERO,
                pendingOrders,
                recentOrders,
                dailyStats
        );
    }

    public static List<OwnerDashboardResponse.DailyStat> buildDailyStats(List<Order> orders, int days) {
        Map<LocalDate, long[]> counts = new LinkedHashMap<>();
        Map<LocalDate, BigDecimal> revenues = new LinkedHashMap<>();
        LocalDate today = LocalDate.now();
        for (int i = days - 1; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            counts.put(d, new long[]{0});
            revenues.put(d, BigDecimal.ZERO);
        }

        for (Order o : orders) {
            if (o.getStatus() == OrderStatus.REJECTED || o.getStatus() == OrderStatus.CANCELLED) {
                continue;
            }
            LocalDate day = o.getCreatedAt().toLocalDate();
            if (counts.containsKey(day)) {
                counts.get(day)[0]++;
                revenues.put(day, revenues.get(day).add(o.getTotalAmount()));
            }
        }

        List<OwnerDashboardResponse.DailyStat> result = new ArrayList<>();
        for (LocalDate d : counts.keySet()) {
            result.add(new OwnerDashboardResponse.DailyStat(
                    d.format(LABEL_FMT),
                    counts.get(d)[0],
                    revenues.get(d)
            ));
        }
        return result;
    }

    public static List<OwnerDashboardResponse.DailyStat> buildEmptyStats(int days) {
        return buildDailyStats(List.of(), days);
    }
}
