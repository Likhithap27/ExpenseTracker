package com.financetracker.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "payment_log")
public class PaymentLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "finance_record_id", nullable = false)
    private FinanceRecord financeRecord;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false)
    private LocalDate paymentDate;

    private String paymentMode;

    private String note;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public PaymentLog() {}

    public PaymentLog(Long id, FinanceRecord financeRecord, BigDecimal amount, LocalDate paymentDate,
                      String paymentMode, String note, LocalDateTime createdAt) {
        this.id = id;
        this.financeRecord = financeRecord;
        this.amount = amount;
        this.paymentDate = paymentDate;
        this.paymentMode = paymentMode;
        this.note = note;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public FinanceRecord getFinanceRecord() { return financeRecord; }
    public void setFinanceRecord(FinanceRecord financeRecord) { this.financeRecord = financeRecord; }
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

    public static PaymentLogBuilder builder() { return new PaymentLogBuilder(); }

    public static class PaymentLogBuilder {
        private Long id;
        private FinanceRecord financeRecord;
        private BigDecimal amount;
        private LocalDate paymentDate;
        private String paymentMode;
        private String note;
        private LocalDateTime createdAt;

        public PaymentLogBuilder id(Long id) { this.id = id; return this; }
        public PaymentLogBuilder financeRecord(FinanceRecord financeRecord) { this.financeRecord = financeRecord; return this; }
        public PaymentLogBuilder amount(BigDecimal amount) { this.amount = amount; return this; }
        public PaymentLogBuilder paymentDate(LocalDate paymentDate) { this.paymentDate = paymentDate; return this; }
        public PaymentLogBuilder paymentMode(String paymentMode) { this.paymentMode = paymentMode; return this; }
        public PaymentLogBuilder note(String note) { this.note = note; return this; }
        public PaymentLogBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public PaymentLog build() { return new PaymentLog(id, financeRecord, amount, paymentDate, paymentMode, note, createdAt); }
    }
}
