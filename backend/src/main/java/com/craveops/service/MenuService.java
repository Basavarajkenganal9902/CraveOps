package com.craveops.service;

import com.craveops.dto.MenuCategoryDto;
import com.craveops.dto.MenuItemRequest;
import com.craveops.dto.MenuItemResponse;
import com.craveops.dto.RestaurantMenuResponse;
import com.craveops.dto.RestaurantResponse;
import com.craveops.entity.MenuCategory;
import com.craveops.entity.MenuItem;
import com.craveops.entity.Restaurant;
import com.craveops.exception.BadRequestException;
import com.craveops.exception.ForbiddenException;
import com.craveops.exception.ResourceNotFoundException;
import com.craveops.repository.MenuCategoryRepository;
import com.craveops.repository.MenuItemRepository;
import com.craveops.repository.RestaurantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MenuService {

    private final MenuItemRepository menuItemRepository;
    private final MenuCategoryRepository menuCategoryRepository;
    private final RestaurantRepository restaurantRepository;
    private final RestaurantService restaurantService;

    public MenuService(
            MenuItemRepository menuItemRepository,
            MenuCategoryRepository menuCategoryRepository,
            RestaurantRepository restaurantRepository,
            RestaurantService restaurantService
    ) {
        this.menuItemRepository = menuItemRepository;
        this.menuCategoryRepository = menuCategoryRepository;
        this.restaurantRepository = restaurantRepository;
        this.restaurantService = restaurantService;
    }

    @Transactional(readOnly = true)
    public RestaurantMenuResponse getPublicRestaurantMenu(Long restaurantId) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .filter(r -> Boolean.TRUE.equals(r.getIsActive()))
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found."));
        return buildMenuResponse(restaurant);
    }

    @Transactional(readOnly = true)
    public RestaurantMenuResponse getOwnerMenu(Long ownerId) {
        Restaurant restaurant = restaurantService.getOwnerRestaurantOrThrow(ownerId);
        return buildMenuResponse(restaurant);
    }

    @Transactional(readOnly = true)
    public List<MenuItemResponse> getPopularDishes() {
        return menuItemRepository.findPopularDishes()
                .stream()
                .limit(8)
                .map(MenuItemResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MenuItemResponse> searchDishes(String query) {
        return menuItemRepository.searchDishes(query != null ? query.trim() : "")
                .stream()
                .limit(24)
                .map(MenuItemResponse::from)
                .toList();
    }

    @Transactional
    public MenuItemResponse createMenuItem(Long ownerId, MenuItemRequest request) {
        Restaurant restaurant = restaurantService.getOwnerRestaurantOrThrow(ownerId);
        MenuCategory category = resolveCategory(restaurant, request.categoryId(), request.categoryName());

        MenuItem item = new MenuItem();
        item.setRestaurant(restaurant);
        item.setCategory(category);
        applyFields(item, request);
        return MenuItemResponse.from(menuItemRepository.save(item));
    }

    @Transactional
    public MenuItemResponse updateMenuItem(Long ownerId, Long itemId, MenuItemRequest request) {
        Restaurant restaurant = restaurantService.getOwnerRestaurantOrThrow(ownerId);
        MenuItem item = menuItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found."));

        if (!item.getRestaurant().getId().equals(restaurant.getId())) {
            throw new ForbiddenException("You can only modify menu items belonging to your own restaurant.");
        }

        MenuCategory category = resolveCategory(restaurant, request.categoryId(), request.categoryName());
        item.setCategory(category);
        applyFields(item, request);
        return MenuItemResponse.from(menuItemRepository.save(item));
    }

    @Transactional
    public void deleteMenuItem(Long ownerId, Long itemId) {
        Restaurant restaurant = restaurantService.getOwnerRestaurantOrThrow(ownerId);
        MenuItem item = menuItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found."));

        if (!item.getRestaurant().getId().equals(restaurant.getId())) {
            throw new ForbiddenException("You can only delete menu items belonging to your own restaurant.");
        }
        menuItemRepository.delete(item);
    }

    private RestaurantMenuResponse buildMenuResponse(Restaurant restaurant) {
        List<MenuCategoryDto> categories = menuCategoryRepository
                .findByRestaurantIdOrderByDisplayOrderAscNameAsc(restaurant.getId())
                .stream()
                .map(MenuCategoryDto::from)
                .toList();

        List<MenuItemResponse> items = menuItemRepository
                .findByRestaurantIdWithCategory(restaurant.getId())
                .stream()
                .map(MenuItemResponse::from)
                .toList();

        return new RestaurantMenuResponse(RestaurantResponse.from(restaurant), categories, items);
    }

    private MenuCategory resolveCategory(Restaurant restaurant, Long categoryId, String categoryName) {
        if (categoryId != null) {
            return menuCategoryRepository.findByIdAndRestaurantId(categoryId, restaurant.getId())
                    .orElseThrow(() -> new BadRequestException("Selected menu category does not belong to your restaurant."));
        }
        if (categoryName != null && !categoryName.trim().isEmpty()) {
            String trimmed = categoryName.trim();
            return menuCategoryRepository.findByRestaurantIdAndNameIgnoreCase(restaurant.getId(), trimmed)
                    .orElseGet(() -> {
                        MenuCategory created = new MenuCategory();
                        created.setRestaurant(restaurant);
                        created.setName(trimmed);
                        int nextOrder = menuCategoryRepository
                                .findByRestaurantIdOrderByDisplayOrderAscNameAsc(restaurant.getId())
                                .size() + 1;
                        created.setDisplayOrder(nextOrder);
                        return menuCategoryRepository.save(created);
                    });
        }
        throw new BadRequestException("Please select or enter a menu category.");
    }

    private void applyFields(MenuItem item, MenuItemRequest req) {
        item.setName(req.name().trim());
        item.setDescription(req.description() != null && !req.description().trim().isEmpty() ? req.description().trim() : null);
        item.setPrice(req.price());
        item.setImageUrl(req.imageUrl() != null && !req.imageUrl().trim().isEmpty() ? req.imageUrl().trim() : null);
        item.setIsVegetarian(Boolean.TRUE.equals(req.isVegetarian()));
        item.setIsPopular(Boolean.TRUE.equals(req.isPopular()));
        item.setIsAvailable(req.isAvailable() != null ? req.isAvailable() : Boolean.TRUE);
    }
}
