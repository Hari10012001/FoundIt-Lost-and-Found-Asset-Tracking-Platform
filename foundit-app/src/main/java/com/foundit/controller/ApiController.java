package com.foundit.controller;

import com.foundit.dto.ItemRequest;
import com.foundit.dto.CategoryResponse;
import com.foundit.dto.FoundItemResponse;
import com.foundit.dto.LostItemResponse;
import com.foundit.service.DashboardService;
import com.foundit.service.ItemService;
import com.foundit.repository.CategoryRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class ApiController {
    private final ItemService itemService;
    private final DashboardService dashboardService;
    private final CategoryRepository categoryRepository;

    @GetMapping("/dashboard")
    public ResponseEntity<?> dashboard(@SessionAttribute(value = "AUTH_USER_ID", required = false) Long userId) {
        return ResponseEntity.ok(dashboardService.userDashboard(userId == null ? 0L : userId));
    }

    @GetMapping("/lost-items")
    public Iterable<LostItemResponse> lostItems() {
        return itemService.allLostItemResponses();
    }

    @GetMapping("/found-items")
    public Iterable<FoundItemResponse> foundItems() {
        return itemService.allFoundItemResponses();
    }

    @PostMapping("/lost-items")
    public LostItemResponse createLost(@SessionAttribute("AUTH_USER_ID") Long userId, @Valid @RequestBody ItemRequest request) {
        return itemService.toLostResponse(itemService.createLost(userId, request));
    }

    @PostMapping("/found-items")
    public FoundItemResponse createFound(@SessionAttribute("AUTH_USER_ID") Long userId, @Valid @RequestBody ItemRequest request) {
        return itemService.toFoundResponse(itemService.createFound(userId, request));
    }

    @GetMapping("/public/categories")
    public ResponseEntity<?> categories() {
        return ResponseEntity.ok(categoryRepository.findAll().stream()
                .map(category -> new CategoryResponse(category.getId(), category.getName(), category.getDescription(), category.isActive()))
                .toList());
    }
}
