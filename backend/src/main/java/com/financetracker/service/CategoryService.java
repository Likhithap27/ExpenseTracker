package com.financetracker.service;

import com.financetracker.dto.CategoryDTO;
import com.financetracker.entity.Category;
import com.financetracker.repository.CategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<CategoryDTO> findAll() {
        return categoryRepository.findAll().stream()
                .map(this::toDTO)
                .toList();
    }

    public CategoryDTO create(CategoryDTO dto) {
        Category saved = categoryRepository.save(
                Category.builder()
                        .name(dto.getName())
                        .type(dto.getType())
                        .build()
        );
        return toDTO(saved);
    }

    public CategoryDTO findById(Long id) {
        return toDTO(getOrThrow(id));
    }

    Category getOrThrow(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Category not found: " + id));
    }

    private CategoryDTO toDTO(Category c) {
        return CategoryDTO.builder()
                .id(c.getId())
                .name(c.getName())
                .type(c.getType())
                .build();
    }
}
