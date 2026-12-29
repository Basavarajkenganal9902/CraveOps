package com.craveops.controller;

import com.craveops.dto.RestaurantRequest;
import com.craveops.dto.RestaurantResponse;
import com.craveops.security.UserPrincipal;
import com.craveops.service.RestaurantService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/owner/restaurants")
public class OwnerRestaurantController {

    private final RestaurantService restaurantService;

    public OwnerRestaurantController(RestaurantService restaurantService) {
        this.restaurantService = restaurantService;
    }

    @GetMapping("/me")
    public ResponseEntity<RestaurantResponse> getMyRestaurant(@AuthenticationPrincipal UserPrincipal principal) {
        return restaurantService.getOwnerRestaurantResponse(principal.getId())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    @PostMapping
    public ResponseEntity<RestaurantResponse> createRestaurant(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody RestaurantRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(restaurantService.createRestaurant(principal.getId(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RestaurantResponse> updateRestaurant(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody RestaurantRequest request
    ) {
        return ResponseEntity.ok(restaurantService.updateRestaurant(principal.getId(), id, request));
    }
}
