package com.foundit.service;

import com.foundit.dto.ItemRequest;
import com.foundit.dto.FoundItemResponse;
import com.foundit.dto.LostItemResponse;
import com.foundit.entity.Category;
import com.foundit.entity.FoundItem;
import com.foundit.entity.LostItem;
import com.foundit.entity.User;
import com.foundit.entity.Role;
import com.foundit.repository.CategoryRepository;
import com.foundit.repository.FoundItemRepository;
import com.foundit.repository.LostItemRepository;
import com.foundit.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ItemService {
    private final LostItemRepository lostItemRepository;
    private final FoundItemRepository foundItemRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public List<LostItem> allLostItems() {
        return lostItemRepository.findAll();
    }

    public List<LostItemResponse> allLostItemResponses() {
        return lostItemRepository.findAll().stream().map(this::toLostResponse).toList();
    }

    public List<FoundItem> allFoundItems() {
        return foundItemRepository.findAll();
    }

    public List<FoundItemResponse> allFoundItemResponses() {
        return foundItemRepository.findAll().stream().map(this::toFoundResponse).toList();
    }

    public LostItem lostById(Long id) {
        return lostItemRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Lost item not found"));
    }

    public FoundItem foundById(Long id) {
        return foundItemRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Found item not found"));
    }

    @Transactional
    public LostItem createLost(Long ownerId, ItemRequest request) {
        User owner = userRepository.findById(ownerId).orElseThrow();
        Category category = categoryRepository.findById(request.categoryId()).orElseThrow();
        LostItem item = LostItem.builder()
                .owner(owner)
                .category(category)
                .title(request.title())
                .description(request.description())
                .location(request.location())
                .lostDate(LocalDate.parse(request.date()))
                .status("Reported")
                .contactInfo(request.contactInfo())
                .imageUrl(request.imageUrl())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
        return lostItemRepository.save(item);
    }

    @Transactional
    public FoundItem createFound(Long ownerId, ItemRequest request) {
        User owner = userRepository.findById(ownerId).orElseThrow();
        Category category = categoryRepository.findById(request.categoryId()).orElseThrow();
        FoundItem item = FoundItem.builder()
                .owner(owner)
                .category(category)
                .title(request.title())
                .description(request.description())
                .foundLocation(request.location())
                .foundDate(LocalDate.parse(request.date()))
                .status("Available")
                .holdingPlace(request.holdingPlace())
                .imageUrl(request.imageUrl())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
        return foundItemRepository.save(item);
    }

    @Transactional
    public LostItem updateLost(Long id, ItemRequest request, Long actorId) {
        LostItem item = lostById(id);
        requireOwnerOrAdmin(item.getOwner().getId(), actorId);
        Category category = categoryRepository.findById(request.categoryId()).orElseThrow();
        item.setCategory(category);
        item.setTitle(request.title());
        item.setDescription(request.description());
        item.setLocation(request.location());
        item.setLostDate(LocalDate.parse(request.date()));
        item.setContactInfo(request.contactInfo());
        item.setImageUrl(request.imageUrl());
        item.setUpdatedAt(LocalDateTime.now());
        return lostItemRepository.save(item);
    }

    @Transactional
    public FoundItem updateFound(Long id, ItemRequest request, Long actorId) {
        FoundItem item = foundById(id);
        requireOwnerOrAdmin(item.getOwner().getId(), actorId);
        Category category = categoryRepository.findById(request.categoryId()).orElseThrow();
        item.setCategory(category);
        item.setTitle(request.title());
        item.setDescription(request.description());
        item.setFoundLocation(request.location());
        item.setFoundDate(LocalDate.parse(request.date()));
        item.setHoldingPlace(request.holdingPlace());
        item.setImageUrl(request.imageUrl());
        item.setUpdatedAt(LocalDateTime.now());
        return foundItemRepository.save(item);
    }

    @Transactional
    public void deleteLost(Long id, Long actorId) {
        LostItem item = lostById(id);
        requireOwnerOrAdmin(item.getOwner().getId(), actorId);
        lostItemRepository.delete(item);
    }

    @Transactional
    public void deleteFound(Long id, Long actorId) {
        FoundItem item = foundById(id);
        requireOwnerOrAdmin(item.getOwner().getId(), actorId);
        foundItemRepository.delete(item);
    }

    private void requireOwnerOrAdmin(Long ownerId, Long actorId) {
        User actor = userRepository.findById(actorId).orElseThrow();
        if (!ownerId.equals(actorId) && actor.getRole() != Role.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("You cannot modify this item");
        }
    }

    public LostItemResponse toLostResponse(LostItem item) {
        return new LostItemResponse(
                item.getId(),
                item.getOwner() == null ? null : item.getOwner().getId(),
                item.getOwner() == null ? null : item.getOwner().getFullName(),
                item.getCategory() == null ? null : item.getCategory().getId(),
                item.getCategory() == null ? null : item.getCategory().getName(),
                item.getTitle(),
                item.getDescription(),
                item.getLocation(),
                item.getLostDate() == null ? null : item.getLostDate().toString(),
                item.getStatus(),
                item.getContactInfo(),
                item.getImageUrl()
        );
    }

    public FoundItemResponse toFoundResponse(FoundItem item) {
        return new FoundItemResponse(
                item.getId(),
                item.getOwner() == null ? null : item.getOwner().getId(),
                item.getOwner() == null ? null : item.getOwner().getFullName(),
                item.getCategory() == null ? null : item.getCategory().getId(),
                item.getCategory() == null ? null : item.getCategory().getName(),
                item.getTitle(),
                item.getDescription(),
                item.getFoundLocation(),
                item.getFoundDate() == null ? null : item.getFoundDate().toString(),
                item.getStatus(),
                item.getHoldingPlace(),
                item.getImageUrl()
        );
    }
}
