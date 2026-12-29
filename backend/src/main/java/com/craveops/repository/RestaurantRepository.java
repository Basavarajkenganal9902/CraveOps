package com.craveops.repository;

import com.craveops.entity.Restaurant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {

    Optional<Restaurant> findByOwnerId(Long ownerId);

    boolean existsBySlug(String slug);

    @Query("""
        SELECT r FROM Restaurant r
        WHERE r.isActive = true
          AND (:search IS NULL OR :search = ''
               OR LOWER(r.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(r.cuisineType) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(r.city) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:cuisine IS NULL OR :cuisine = '' OR LOWER(r.cuisineType) = LOWER(:cuisine))
          AND (:available IS NULL OR r.isAvailable = :available)
        ORDER BY r.isAvailable DESC, r.rating DESC, r.name ASC
    """)
    Page<Restaurant> searchPublicRestaurants(
            @Param("search") String search,
            @Param("cuisine") String cuisine,
            @Param("available") Boolean available,
            Pageable pageable
    );

    @Query("SELECT DISTINCT r.cuisineType FROM Restaurant r WHERE r.isActive = true ORDER BY r.cuisineType ASC")
    List<String> findDistinctActiveCuisines();

    List<Restaurant> findAllByOrderByCreatedAtDesc();

    long countByIsActiveTrue();
}
