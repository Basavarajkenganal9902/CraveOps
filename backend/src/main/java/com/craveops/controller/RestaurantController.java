package com.craveops.controller;

import com.craveops.dto.MenuItemResponse;
import com.craveops.dto.PageResponse;
import com.craveops.dto.RestaurantMenuResponse;
import com.craveops.dto.RestaurantResponse;
import com.craveops.service.MenuService;
import com.craveops.service.RestaurantService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class RestaurantController {

    private final RestaurantService restaurantService;
    private final MenuService menuService;

    public RestaurantController(RestaurantService restaurantService, MenuService menuService) {
        this.restaurantService = restaurantService;
        this.menuService = menuService;
    }

    @GetMapping("/restaurants")
    public ResponseEntity<PageResponse<RestaurantResponse>> listRestaurants(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String cuisine,
            @RequestParam(required = false) Boolean available,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "24") int size
    ) {
        return ResponseEntity.ok(restaurantService.getPublicRestaurants(search, cuisine, available, page, size));
    }

    @GetMapping("/restaurants/cuisines")
    public ResponseEntity<List<String>> listCuisines() {
        return ResponseEntity.ok(restaurantService.getCuisines());
    }

    @GetMapping("/restaurants/{id}")
    public ResponseEntity<RestaurantResponse> getRestaurant(@PathVariable Long id) {
        return ResponseEntity.ok(restaurantService.getPublicRestaurantById(id));
    }

    @GetMapping("/restaurants/{id}/menu")
    public ResponseEntity<RestaurantMenuResponse> getRestaurantMenu(@PathVariable Long id) {
        return ResponseEntity.ok(menuService.getPublicRestaurantMenu(id));
    }

    @GetMapping("/dishes/popular")
    public ResponseEntity<List<MenuItemResponse>> getPopularDishes() {
        return ResponseEntity.ok(menuService.getPopularDishes());
    }

    @GetMapping("/dishes/search")
    public ResponseEntity<List<MenuItemResponse>> searchDishes(@RequestParam(defaultValue = "") String q) {
        return ResponseEntity.ok(menuService.searchDishes(q));
    }
}
