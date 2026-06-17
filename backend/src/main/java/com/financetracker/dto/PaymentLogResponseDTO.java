package com.financetracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class PaymentLogResponseDTO {

    private Long id;
    private BigDecimal amount;
    private LocalDate paymentDate;
    private String paymentMode;
    private String note;
    private LocalDateTime createdAt;

    public PaymentLogResponseDTO() {}

    public PaymentLogResponseDTO(Long id, BigDecimal amount, LocalDate paymentDate,
                                  String paymentMode, String note, LocalDateTime createdAt) {
        this.id = id;
        this.amount = amount;
        this.paymentDate = paymentDate;
        this.paymentMode = paymentMode;
        this.note = note;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public LocalDate getPaymentDate() { return paymentDate; }
    public void setPaymentDate(LocalDate paymentDate) { this.paymentDate = paymentDate; }
    public String getPaymentMode() { return paymentMode; }
    public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static PaymentLogResponseDTOBuilder builder() { return new PaymentLogResponseDTOBuilder(); }

    public static class PaymentLogResponseDTOBuilder {
        private Long id;
        private BigDecimal amount;
        private LocalDate paymentDate;
        private String paymentMode;
        private String note;
        private LocalDateTime createdAt;

        public PaymentLogResponseDTOBuilder id(Long id) { this.id = id; return this; }
        public PaymentLogResponseDTOBuilder amount(BigDecimal a) { this.amount = a; return this; }
        public PaymentLogResponseDTOBuilder paymentDate(LocalDate d) { this.paymentDate = d; return this; }
        public PaymentLogResponseDTOBuilder paymentMode(String m) { this.paymentMode = m; return this; }
        public PaymentLogResponseDTOBuilder note(String note) { this.note = note; return this; }
        public PaymentLogResponseDTOBuilder createdAt(LocalDateTime t) { this.createdAt = t; return this; }
        public PaymentLogResponseDTO build() { return new PaymentLogResponseDTO(id, amount, paymentDate, paymentMode, note, createdAt); }
    }
}
