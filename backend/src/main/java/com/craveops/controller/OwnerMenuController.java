package com.craveops.controller;

import com.craveops.dto.MenuItemRequest;
import com.craveops.dto.MenuItemResponse;
import com.craveops.dto.RestaurantMenuResponse;
import com.craveops.security.UserPrincipal;
import com.craveops.service.MenuService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/owner/menu")
public class OwnerMenuController {

    private final MenuService menuService;

    public OwnerMenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping
    public ResponseEntity<RestaurantMenuResponse> getOwnerMenu(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(menuService.getOwnerMenu(principal.getId()));
    }

    @PostMapping
    public ResponseEntity<MenuItemResponse> createMenuItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody MenuItemRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(menuService.createMenuItem(principal.getId(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MenuItemResponse> updateMenuItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody MenuItemRequest request
    ) {
        return ResponseEntity.ok(menuService.updateMenuItem(principal.getId(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMenuItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        menuService.deleteMenuItem(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
