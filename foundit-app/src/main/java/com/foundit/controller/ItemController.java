package com.foundit.controller;

import com.foundit.dto.ItemRequest;
import com.foundit.dto.FoundItemResponse;
import com.foundit.dto.LostItemResponse;
import com.foundit.entity.FoundItem;
import com.foundit.entity.LostItem;
import com.foundit.service.ItemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ItemController {
    private final ItemService itemService;

    @GetMapping("/api/lost-items/{id}")
    public LostItemResponse lostById(@PathVariable Long id) {
        return itemService.toLostResponse(itemService.lostById(id));
    }

    @GetMapping("/api/found-items/{id}")
    public FoundItemResponse foundById(@PathVariable Long id) {
        return itemService.toFoundResponse(itemService.foundById(id));
    }

    @PutMapping("/api/lost-items/{id}")
    public LostItemResponse updateLost(@PathVariable Long id, @SessionAttribute("AUTH_USER_ID") Long userId, @Valid @RequestBody ItemRequest request) {
        return itemService.toLostResponse(itemService.updateLost(id, request, userId));
    }

    @PutMapping("/api/found-items/{id}")
    public FoundItemResponse updateFound(@PathVariable Long id, @SessionAttribute("AUTH_USER_ID") Long userId, @Valid @RequestBody ItemRequest request) {
        return itemService.toFoundResponse(itemService.updateFound(id, request, userId));
    }

    @DeleteMapping("/api/lost-items/{id}")
    public void deleteLost(@PathVariable Long id, @SessionAttribute("AUTH_USER_ID") Long userId) {
        itemService.deleteLost(id, userId);
    }

    @DeleteMapping("/api/found-items/{id}")
    public void deleteFound(@PathVariable Long id, @SessionAttribute("AUTH_USER_ID") Long userId) {
        itemService.deleteFound(id, userId);
    }
}
