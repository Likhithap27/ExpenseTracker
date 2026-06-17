package com.financetracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class ExpenseResponseDTO {

    private Long id;
    private String categoryName;
    private BigDecimal amount;
    private LocalDate expenseDate;
    private String note;
    private LocalDateTime createdAt;

    public ExpenseResponseDTO() {}

    public ExpenseResponseDTO(Long id, String categoryName, BigDecimal amount, LocalDate expenseDate,
                               String note, LocalDateTime createdAt) {
        this.id = id;
        this.categoryName = categoryName;
        this.amount = amount;
        this.expenseDate = expenseDate;
        this.note = note;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public LocalDate getExpenseDate() { return expenseDate; }
    public void setExpenseDate(LocalDate expenseDate) { this.expenseDate = expenseDate; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static ExpenseResponseDTOBuilder builder() { return new ExpenseResponseDTOBuilder(); }

    public static class ExpenseResponseDTOBuilder {
        private Long id;
        private String categoryName;
        private BigDecimal amount;
        private LocalDate expenseDate;
        private String note;
        private LocalDateTime createdAt;

        public ExpenseResponseDTOBuilder id(Long id) { this.id = id; return this; }
        public ExpenseResponseDTOBuilder categoryName(String n) { this.categoryName = n; return this; }
        public ExpenseResponseDTOBuilder amount(BigDecimal amount) { this.amount = amount; return this; }
        public ExpenseResponseDTOBuilder expenseDate(LocalDate d) { this.expenseDate = d; return this; }
        public ExpenseResponseDTOBuilder note(String note) { this.note = note; return this; }
        public ExpenseResponseDTOBuilder createdAt(LocalDateTime t) { this.createdAt = t; return this; }
        public ExpenseResponseDTO build() { return new ExpenseResponseDTO(id, categoryName, amount, expenseDate, note, createdAt); }
    }
}
