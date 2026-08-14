package com.foundit.repository;

import com.foundit.entity.LostItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LostItemRepository extends JpaRepository<LostItem, Long> {
    List<LostItem> findByOwnerId(Long ownerId);
    List<LostItem> findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String title, String description);
}
