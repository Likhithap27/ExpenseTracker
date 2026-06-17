package com.financetracker;

import com.financetracker.entity.Category;
import com.financetracker.repository.CategoryRepository;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import java.util.List;

@Component
public class DataSeeder {

    private final CategoryRepository categoryRepository;

    public DataSeeder(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @PostConstruct
    public void seed() {
        if (categoryRepository.count() > 0) return;

        List<Category> defaults = List.of(
            category("Food",          "EXPENSE"),
            category("Transport",     "EXPENSE"),
            category("Rent",          "EXPENSE"),
            category("Utilities",     "EXPENSE"),
            category("Entertainment", "EXPENSE"),
            category("Healthcare",    "EXPENSE"),
            category("Shopping",      "EXPENSE"),
            category("Education",     "EXPENSE"),
            category("Other",         "EXPENSE"),
            category("Salary",        "INCOME"),
            category("Freelance",     "INCOME"),
            category("Investment",    "INCOME"),
            category("Other",         "INCOME")
        );

        categoryRepository.saveAll(defaults);
    }

    private Category category(String name, String type) {
        return Category.builder().name(name).type(type).build();
    }
}
