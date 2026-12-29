package com.craveops.dto;

import com.craveops.entity.MenuCategory;

public record MenuCategoryDto(
        Long id,
        String name,
        Integer displayOrder
) {
    public static MenuCategoryDto from(MenuCategory c) {
        return new MenuCategoryDto(c.getId(), c.getName(), c.getDisplayOrder());
    }
}
