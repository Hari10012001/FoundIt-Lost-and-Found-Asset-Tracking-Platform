package com.foundit.controller;

import com.foundit.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequiredArgsConstructor
public class AdminController {
    private final DashboardService dashboardService;

    @GetMapping("/api/admin/dashboard")
    public Map<String, Object> dashboard() {
        return dashboardService.adminDashboard();
    }
}
