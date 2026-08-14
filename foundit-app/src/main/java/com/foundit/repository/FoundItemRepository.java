package com.foundit.repository;

import com.foundit.entity.FoundItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FoundItemRepository extends JpaRepository<FoundItem, Long> {
    List<FoundItem> findByOwnerId(Long ownerId);
    List<FoundItem> findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String title, String description);
}
