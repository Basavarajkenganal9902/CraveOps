package com.craveops.service;

import com.craveops.dto.PageResponse;
import com.craveops.dto.RestaurantRequest;
import com.craveops.dto.RestaurantResponse;
import com.craveops.entity.Restaurant;
import com.craveops.entity.User;
import com.craveops.exception.BadRequestException;
import com.craveops.exception.ConflictException;
import com.craveops.exception.ForbiddenException;
import com.craveops.exception.ResourceNotFoundException;
import com.craveops.repository.RestaurantRepository;
import com.craveops.util.OrderNumberGenerator;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final UserService userService;

    public RestaurantService(RestaurantRepository restaurantRepository, UserService userService) {
        this.restaurantRepository = restaurantRepository;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public PageResponse<RestaurantResponse> getPublicRestaurants(String search, String cuisine, Boolean available, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);
        Page<Restaurant> result = restaurantRepository.searchPublicRestaurants(
                normalize(search),
                normalize(cuisine),
                available,
                PageRequest.of(safePage, safeSize)
        );
        return new PageResponse<>(
                result.getContent().stream().map(RestaurantResponse::from).toList(),
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages(),
                result.isLast()
        );
    }

    @Transactional(readOnly = true)
    public List<String> getCuisines() {
        return restaurantRepository.findDistinctActiveCuisines();
    }

    @Transactional(readOnly = true)
    public RestaurantResponse getPublicRestaurantById(Long id) {
        Restaurant restaurant = restaurantRepository.findById(id)
                .filter(r -> Boolean.TRUE.equals(r.getIsActive()))
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found."));
        return RestaurantResponse.from(restaurant);
    }

    @Transactional(readOnly = true)
    public Optional<Restaurant> findOwnerRestaurant(Long ownerId) {
        return restaurantRepository.findByOwnerId(ownerId);
    }

    @Transactional(readOnly = true)
    public Restaurant getOwnerRestaurantOrThrow(Long ownerId) {
        return restaurantRepository.findByOwnerId(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Please create your restaurant profile first."));
    }

    @Transactional(readOnly = true)
    public Optional<RestaurantResponse> getOwnerRestaurantResponse(Long ownerId) {
        return restaurantRepository.findByOwnerId(ownerId).map(RestaurantResponse::from);
    }

    @Transactional
    public RestaurantResponse createRestaurant(Long ownerId, RestaurantRequest request) {
        if (restaurantRepository.findByOwnerId(ownerId).isPresent()) {
            throw new ConflictException("You already have a restaurant profile. Use edit to update it.");
        }
        validateDeliveryTimes(request.deliveryTimeMin(), request.deliveryTimeMax());

        User owner = userService.getEntityById(ownerId);
        Restaurant restaurant = new Restaurant();
        restaurant.setOwner(owner);
        restaurant.setSlug(generateUniqueSlug(request.name()));
        restaurant.setRating(new BigDecimal("4.60"));
        restaurant.setIsActive(Boolean.TRUE);
        applyFields(restaurant, request);

        return RestaurantResponse.from(restaurantRepository.save(restaurant));
    }

    @Transactional
    public RestaurantResponse updateRestaurant(Long ownerId, Long restaurantId, RestaurantRequest request) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found."));
        if (!restaurant.getOwner().getId().equals(ownerId)) {
            throw new ForbiddenException("You can only manage your own restaurant.");
        }
        validateDeliveryTimes(request.deliveryTimeMin(), request.deliveryTimeMax());
        applyFields(restaurant, request);
        return RestaurantResponse.from(restaurantRepository.save(restaurant));
    }

    private void validateDeliveryTimes(Integer min, Integer max) {
        if (min != null && max != null && min > max) {
            throw new BadRequestException("Minimum delivery time cannot exceed maximum delivery time.");
        }
    }

    private void applyFields(Restaurant r, RestaurantRequest req) {
        r.setName(req.name().trim());
        r.setDescription(normalize(req.description()));
        r.setCuisineType(req.cuisineType().trim());
        r.setImageUrl(normalize(req.imageUrl()));
        r.setAddress(req.address().trim());
        r.setCity(req.city().trim());
        r.setPhone(normalize(req.phone()));
        r.setDeliveryTimeMin(req.deliveryTimeMin());
        r.setDeliveryTimeMax(req.deliveryTimeMax());
        r.setMinOrderAmount(req.minOrderAmount());
        r.setDeliveryFee(req.deliveryFee());
        r.setIsAvailable(req.isAvailable() != null ? req.isAvailable() : Boolean.TRUE);
    }

    private String generateUniqueSlug(String name) {
        String base = OrderNumberGenerator.slugify(name);
        String candidate = base;
        int suffix = 1;
        while (restaurantRepository.existsBySlug(candidate)) {
            candidate = base + "-" + suffix++;
        }
        return candidate;
    }

    private String normalize(String value) {
        if (value == null || value.trim().isEmpty()) return null;
        return value.trim();
    }
}
