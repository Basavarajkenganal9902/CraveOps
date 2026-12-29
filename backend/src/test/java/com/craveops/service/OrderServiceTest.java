package com.craveops.service;

import com.craveops.dto.OrderResponse;
import com.craveops.dto.PlaceOrderRequest;
import com.craveops.dto.UpdateOrderStatusRequest;
import com.craveops.entity.*;
import com.craveops.exception.BadRequestException;
import com.craveops.repository.MenuItemRepository;
import com.craveops.repository.OrderRepository;
import com.craveops.repository.RestaurantRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;
    @Mock
    private RestaurantRepository restaurantRepository;
    @Mock
    private MenuItemRepository menuItemRepository;
    @Mock
    private UserService userService;
    @Mock
    private RestaurantService restaurantService;

    private OrderService orderService;
    private User customer;
    private User owner;
    private Restaurant restaurant;
    private MenuItem dish;

    @BeforeEach
    void setUp() {
        orderService = new OrderService(orderRepository, restaurantRepository, menuItemRepository, userService, restaurantService);

        customer = new User();
        customer.setId(2L);
        customer.setFullName("Aria Chen");
        customer.setEmail("aria@example.com");
        customer.setRole(Role.CUSTOMER);

        owner = new User();
        owner.setId(5L);
        owner.setFullName("Chef Marco");
        owner.setRole(Role.RESTAURANT_OWNER);

        restaurant = new Restaurant();
        restaurant.setId(1L);
        restaurant.setOwner(owner);
        restaurant.setName("Casa Oliva");
        restaurant.setDeliveryFee(new BigDecimal("3.00"));
        restaurant.setMinOrderAmount(new BigDecimal("10.00"));
        restaurant.setIsActive(true);
        restaurant.setIsAvailable(true);

        dish = new MenuItem();
        dish.setId(100L);
        dish.setRestaurant(restaurant);
        dish.setName("Margherita Classica");
        dish.setPrice(new BigDecimal("16.00"));
        dish.setIsAvailable(true);
    }

    @Test
    void placeOrder_calculatesTotalsOnServer() {
        when(userService.getEntityById(2L)).thenReturn(customer);
        when(restaurantRepository.findById(1L)).thenReturn(Optional.of(restaurant));
        when(menuItemRepository.findById(100L)).thenReturn(Optional.of(dish));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(99L);
            return o;
        });

        PlaceOrderRequest req = new PlaceOrderRequest(
                1L,
                List.of(new PlaceOrderRequest.OrderItemRequest(100L, 2)),
                "124 Oak Street",
                "Austin",
                "78701",
                "555-0199",
                "Extra basil please",
                PaymentMethod.SIMULATED_ONLINE
        );

        OrderResponse res = orderService.placeOrder(2L, req);

        assertEquals(new BigDecimal("32.00"), res.subtotal());
        assertEquals(new BigDecimal("3.00"), res.deliveryFee());
        assertEquals(new BigDecimal("1.60"), res.taxAmount()); // 5% of 32.00
        assertEquals(new BigDecimal("36.60"), res.totalAmount());
        assertEquals(PaymentStatus.PAID, res.paymentStatus());
        assertEquals(OrderStatus.PLACED, res.status());
    }

    @Test
    void placeOrder_rejectsUnavailableMenuItem() {
        dish.setIsAvailable(false);
        when(userService.getEntityById(2L)).thenReturn(customer);
        when(restaurantRepository.findById(1L)).thenReturn(Optional.of(restaurant));
        when(menuItemRepository.findById(100L)).thenReturn(Optional.of(dish));

        PlaceOrderRequest req = new PlaceOrderRequest(
                1L,
                List.of(new PlaceOrderRequest.OrderItemRequest(100L, 1)),
                "124 Oak Street",
                "Austin",
                "78701",
                "555-0199",
                null,
                PaymentMethod.CASH_ON_DELIVERY
        );

        assertThrows(BadRequestException.class, () -> orderService.placeOrder(2L, req));
    }

    @Test
    void updateStatus_rejectsInvalidLifecycleSkip() {
        Order order = new Order();
        order.setId(55L);
        order.setCustomer(customer);
        order.setRestaurant(restaurant);
        order.setStatus(OrderStatus.PLACED);

        when(restaurantService.getOwnerRestaurantOrThrow(5L)).thenReturn(restaurant);
        when(orderRepository.findByIdWithDetails(55L)).thenReturn(Optional.of(order));

        assertThrows(BadRequestException.class, () ->
                orderService.updateOwnerOrderStatus(5L, 55L, new UpdateOrderStatusRequest(OrderStatus.DELIVERED, null)));
    }
}
