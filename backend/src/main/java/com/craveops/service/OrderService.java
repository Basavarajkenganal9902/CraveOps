package com.craveops.service;

import com.craveops.dto.OrderResponse;
import com.craveops.dto.PlaceOrderRequest;
import com.craveops.dto.UpdateOrderStatusRequest;
import com.craveops.entity.*;
import com.craveops.exception.BadRequestException;
import com.craveops.exception.ForbiddenException;
import com.craveops.exception.ResourceNotFoundException;
import com.craveops.repository.MenuItemRepository;
import com.craveops.repository.OrderRepository;
import com.craveops.repository.RestaurantRepository;
import com.craveops.util.OrderNumberGenerator;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class OrderService {

    private static final BigDecimal TAX_RATE = new BigDecimal("0.05");

    private final OrderRepository orderRepository;
    private final RestaurantRepository restaurantRepository;
    private final MenuItemRepository menuItemRepository;
    private final UserService userService;
    private final RestaurantService restaurantService;

    public OrderService(
            OrderRepository orderRepository,
            RestaurantRepository restaurantRepository,
            MenuItemRepository menuItemRepository,
            UserService userService,
            RestaurantService restaurantService
    ) {
        this.orderRepository = orderRepository;
        this.restaurantRepository = restaurantRepository;
        this.menuItemRepository = menuItemRepository;
        this.userService = userService;
        this.restaurantService = restaurantService;
    }

    @Transactional
    public OrderResponse placeOrder(Long customerId, PlaceOrderRequest request) {
        User customer = userService.getEntityById(customerId);
        Restaurant restaurant = restaurantRepository.findById(request.restaurantId())
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found."));

        if (!Boolean.TRUE.equals(restaurant.getIsActive())) {
            throw new BadRequestException("This restaurant is currently unavailable on CraveOps.");
        }
        if (!Boolean.TRUE.equals(restaurant.getIsAvailable())) {
            throw new BadRequestException(restaurant.getName() + " is currently closed and not accepting orders.");
        }

        // Aggregate quantities by menu item ID in case duplicates were submitted
        Map<Long, Integer> mergedItems = new LinkedHashMap<>();
        for (PlaceOrderRequest.OrderItemRequest line : request.items()) {
            int qty = line.quantity();
            if (qty < 1 || qty > 50) {
                throw new BadRequestException("Item quantities must be between 1 and 50.");
            }
            mergedItems.merge(line.menuItemId(), qty, Integer::sum);
        }

        if (mergedItems.isEmpty()) {
            throw new BadRequestException("Your cart is empty.");
        }

        Order order = new Order();
        order.setOrderNumber(OrderNumberGenerator.generate());
        order.setCustomer(customer);
        order.setRestaurant(restaurant);
        order.setStatus(OrderStatus.PLACED);
        order.setPaymentMethod(request.paymentMethod());
        order.setPaymentStatus(request.paymentMethod() == PaymentMethod.SIMULATED_ONLINE
                ? PaymentStatus.PAID
                : PaymentStatus.PENDING);

        BigDecimal subtotal = BigDecimal.ZERO;

        for (Map.Entry<Long, Integer> entry : mergedItems.entrySet()) {
            Long menuItemId = entry.getKey();
            int qty = entry.getValue();

            MenuItem menuItem = menuItemRepository.findById(menuItemId)
                    .orElseThrow(() -> new ResourceNotFoundException("Menu item not found: " + menuItemId));

            if (!menuItem.getRestaurant().getId().equals(restaurant.getId())) {
                throw new BadRequestException("All items in an order must belong to the same restaurant.");
            }
            if (!Boolean.TRUE.equals(menuItem.getIsAvailable())) {
                throw new BadRequestException(menuItem.getName() + " is currently unavailable. Please remove it from your cart.");
            }

            BigDecimal unitPrice = menuItem.getPrice().setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(qty)).setScale(2, RoundingMode.HALF_UP);
            subtotal = subtotal.add(lineTotal);

            OrderItem orderItem = new OrderItem();
            orderItem.setMenuItem(menuItem);
            orderItem.setItemName(menuItem.getName());
            orderItem.setUnitPrice(unitPrice);
            orderItem.setQuantity(qty);
            orderItem.setLineTotal(lineTotal);
            order.addItem(orderItem);
        }

        BigDecimal minOrder = restaurant.getMinOrderAmount() != null
                ? restaurant.getMinOrderAmount().setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;
        if (subtotal.compareTo(minOrder) < 0) {
            throw new BadRequestException("Minimum order amount for " + restaurant.getName() + " is ₹" + minOrder + ".");
        }

        BigDecimal deliveryFee = restaurant.getDeliveryFee() != null
                ? restaurant.getDeliveryFee().setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;
        BigDecimal taxAmount = subtotal.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalAmount = subtotal.add(deliveryFee).add(taxAmount).setScale(2, RoundingMode.HALF_UP);

        order.setSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
        order.setDeliveryFee(deliveryFee);
        order.setTaxAmount(taxAmount);
        order.setTotalAmount(totalAmount);
        order.setDeliveryAddress(request.deliveryAddress().trim());
        order.setDeliveryCity(request.deliveryCity().trim());
        order.setDeliveryPostalCode(trimOrNull(request.deliveryPostalCode()));
        order.setDeliveryPhone(request.deliveryPhone().trim());
        order.setCustomerNotes(trimOrNull(request.customerNotes()));

        Order saved = orderRepository.save(order);
        return OrderResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(Long customerId) {
        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(OrderResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long orderId, Long requesterId, Role requesterRole) {
        Order order = orderRepository.findByIdWithDetails(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));

        boolean isCustomerOwner = order.getCustomer().getId().equals(requesterId);
        boolean isRestaurantOwner = order.getRestaurant().getOwner().getId().equals(requesterId);
        boolean isAdmin = requesterRole == Role.ADMIN;

        if (!isCustomerOwner && !isRestaurantOwner && !isAdmin) {
            throw new ForbiddenException("You do not have permission to view this order.");
        }
        return OrderResponse.from(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getOwnerOrders(Long ownerId) {
        Restaurant restaurant = restaurantService.getOwnerRestaurantOrThrow(ownerId);
        return orderRepository.findByRestaurantIdOrderByCreatedAtDesc(restaurant.getId())
                .stream()
                .map(OrderResponse::from)
                .toList();
    }

    @Transactional
    public OrderResponse updateOwnerOrderStatus(Long ownerId, Long orderId, UpdateOrderStatusRequest request) {
        Restaurant restaurant = restaurantService.getOwnerRestaurantOrThrow(ownerId);
        Order order = orderRepository.findByIdWithDetails(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));

        if (!order.getRestaurant().getId().equals(restaurant.getId())) {
            throw new ForbiddenException("You can only update orders belonging to your own restaurant.");
        }

        OrderStatus current = order.getStatus();
        OrderStatus next = request.status();

        if (current == next) {
            return OrderResponse.from(order);
        }

        if (!current.canTransitionTo(next)) {
            throw new BadRequestException("Cannot change order status from " + current + " to " + next + ".");
        }

        if (next == OrderStatus.REJECTED) {
            String reason = trimOrNull(request.rejectionReason());
            if (reason == null) {
                throw new BadRequestException("Please provide a reason when rejecting an order.");
            }
            order.setRejectionReason(reason);
            if (order.getPaymentStatus() == PaymentStatus.PAID) {
                order.setPaymentStatus(PaymentStatus.REFUNDED);
            }
        }

        if (next == OrderStatus.DELIVERED && order.getPaymentMethod() == PaymentMethod.CASH_ON_DELIVERY) {
            order.setPaymentStatus(PaymentStatus.PAID);
        }

        order.setStatus(next);
        return OrderResponse.from(orderRepository.save(order));
    }

    private String trimOrNull(String val) {
        if (val == null || val.trim().isEmpty()) return null;
        return val.trim();
    }
}
