package com.craveops.controller;

import com.craveops.dto.OwnerDashboardResponse;
import com.craveops.security.UserPrincipal;
import com.craveops.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/owner/dashboard")
public class OwnerDashboardController {

    private final DashboardService dashboardService;

    public OwnerDashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public ResponseEntity<OwnerDashboardResponse> getDashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(dashboardService.getOwnerDashboard(principal.getId()));
    }
}
