package com.subtracker.repository;

import com.subtracker.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CategoryRepository extends JpaRepository<Category, UUID> {
    
    List<Category> findByUserId(UUID userId);
    
    boolean existsByUserIdAndName(UUID userId, String name);
}
