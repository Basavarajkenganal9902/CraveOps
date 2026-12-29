package com.craveops.dto;

import java.util.List;

public record RestaurantMenuResponse(
        RestaurantResponse restaurant,
        List<MenuCategoryDto> categories,
        List<MenuItemResponse> items
) {
}
