package com.craveops.service;

import com.craveops.dto.AdminDashboardResponse;
import com.craveops.dto.OrderResponse;
import com.craveops.dto.RestaurantResponse;
import com.craveops.dto.UserResponse;
import com.craveops.entity.Order;
import com.craveops.entity.Restaurant;
import com.craveops.entity.Role;
import com.craveops.entity.User;
import com.craveops.exception.BadRequestException;
import com.craveops.exception.ResourceNotFoundException;
import com.craveops.repository.OrderRepository;
import com.craveops.repository.RestaurantRepository;
import com.craveops.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final OrderRepository orderRepository;

    public AdminService(
            UserRepository userRepository,
            RestaurantRepository restaurantRepository,
            OrderRepository orderRepository
    ) {
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard() {
        long totalCustomers = userRepository.countByRole(Role.CUSTOMER);
        long totalRestaurants = restaurantRepository.count();
        long activeRestaurants = restaurantRepository.countByIsActiveTrue();
        long totalOrders = orderRepository.count();
        BigDecimal totalRevenue = orderRepository.sumTotalRevenue();

        List<UserResponse> recentUsers = userRepository.findTop8ByOrderByCreatedAtDesc()
                .stream()
                .map(UserResponse::from)
                .toList();

        List<OrderResponse> recentOrders = orderRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 10))
                .getContent()
                .stream()
                .map(OrderResponse::from)
                .toList();

        LocalDateTime sevenDaysAgo = LocalDate.now().minusDays(6).atStartOfDay();
        List<Order> rangeOrders = orderRepository.findByCreatedAtAfterOrderByCreatedAtAsc(sevenDaysAgo);

        return new AdminDashboardResponse(
                totalCustomers,
                totalRestaurants,
                activeRestaurants,
                totalOrders,
                totalRevenue != null ? totalRevenue : BigDecimal.ZERO,
                recentUsers,
                recentOrders,
                DashboardService.buildDailyStats(rangeOrders, 7)
        );
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 200))
                .getContent()
                .stream()
                .map(UserResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<RestaurantResponse> getAllRestaurants() {
        return restaurantRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(RestaurantResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 100))
                .getContent()
                .stream()
                .map(OrderResponse::from)
                .toList();
    }

    @Transactional
    public RestaurantResponse updateRestaurantActiveStatus(Long restaurantId, boolean active) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found."));
        restaurant.setIsActive(active);
        return RestaurantResponse.from(restaurantRepository.save(restaurant));
    }

    @Transactional
    public UserResponse updateUserActiveStatus(Long adminId, Long userId, boolean active) {
        if (adminId.equals(userId) && !active) {
            throw new BadRequestException("You cannot disable your own admin account.");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        user.setActive(active);
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateUserRole(Long adminId, Long userId, Role role) {
        if (adminId.equals(userId) && role != Role.ADMIN) {
            throw new BadRequestException("You cannot remove your own admin role.");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        user.setRole(role);
        return UserResponse.from(userRepository.save(user));
    }
}
