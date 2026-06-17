package com.financetracker.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public class PaymentLogRequestDTO {

    @NotNull(message = "Finance record is required")
    private Long financeRecordId;

    @NotNull(message = "Amount is required")
    private BigDecimal amount;

    @NotNull(message = "Payment date is required")
    private LocalDate paymentDate;

    private String paymentMode;

    private String note;

    public PaymentLogRequestDTO() {}

    public PaymentLogRequestDTO(Long financeRecordId, BigDecimal amount, LocalDate paymentDate,
                                 String paymentMode, String note) {
        this.financeRecordId = financeRecordId;
        this.amount = amount;
        this.paymentDate = paymentDate;
        this.paymentMode = paymentMode;
        this.note = note;
    }

    public Long getFinanceRecordId() { return financeRecordId; }
    public void setFinanceRecordId(Long financeRecordId) { this.financeRecordId = financeRecordId; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public LocalDate getPaymentDate() { return paymentDate; }
    public void setPaymentDate(LocalDate paymentDate) { this.paymentDate = paymentDate; }
    public String getPaymentMode() { return paymentMode; }
    public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
