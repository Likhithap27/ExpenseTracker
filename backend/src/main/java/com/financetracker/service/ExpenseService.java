package com.financetracker.service;

import com.financetracker.dto.ExpenseRequestDTO;
import com.financetracker.dto.ExpenseResponseDTO;
import com.financetracker.entity.Category;
import com.financetracker.entity.Expense;
import com.financetracker.repository.ExpenseRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final CategoryService categoryService;

    public ExpenseService(ExpenseRepository expenseRepository, CategoryService categoryService) {
        this.expenseRepository = expenseRepository;
        this.categoryService = categoryService;
    }

    public ExpenseResponseDTO create(ExpenseRequestDTO dto) {
        Category category = categoryService.getOrThrow(dto.getCategoryId());
        Expense saved = expenseRepository.save(
                Expense.builder()
                        .category(category)
                        .amount(dto.getAmount())
                        .expenseDate(dto.getExpenseDate())
                        .note(dto.getNote())
                        .build()
        );
        return toDTO(saved);
    }

    public List<ExpenseResponseDTO> findAll(Long categoryId, LocalDate startDate, LocalDate endDate) {
        List<Expense> expenses;

        if (categoryId != null && startDate != null && endDate != null) {
            expenses = expenseRepository.findByCategoryId(categoryId).stream()
                    .filter(e -> !e.getExpenseDate().isBefore(startDate)
                             && !e.getExpenseDate().isAfter(endDate))
                    .toList();
        } else if (categoryId != null) {
            expenses = expenseRepository.findByCategoryId(categoryId);
        } else if (startDate != null && endDate != null) {
            expenses = expenseRepository.findByExpenseDateBetween(startDate, endDate);
        } else {
            expenses = expenseRepository.findAll();
        }

        return expenses.stream().map(this::toDTO).toList();
    }

    public ExpenseResponseDTO findById(Long id) {
        return toDTO(getOrThrow(id));
    }

    public ExpenseResponseDTO update(Long id, ExpenseRequestDTO dto) {
        Expense expense = getOrThrow(id);
        Category category = categoryService.getOrThrow(dto.getCategoryId());

        expense.setCategory(category);
        expense.setAmount(dto.getAmount());
        expense.setExpenseDate(dto.getExpenseDate());
        expense.setNote(dto.getNote());

        return toDTO(expenseRepository.save(expense));
    }

    public void delete(Long id) {
        getOrThrow(id);
        expenseRepository.deleteById(id);
    }

    private Expense getOrThrow(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Expense not found: " + id));
    }

    private ExpenseResponseDTO toDTO(Expense e) {
        return ExpenseResponseDTO.builder()
                .id(e.getId())
                .categoryName(e.getCategory().getName())
                .amount(e.getAmount())
                .expenseDate(e.getExpenseDate())
                .note(e.getNote())
                .createdAt(e.getCreatedAt())
                .build();
    }
}
