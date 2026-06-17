package com.financetracker.entity;

import com.financetracker.enums.Direction;
import com.financetracker.enums.RecordType;
import com.financetracker.enums.Status;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "finance_record")
public class FinanceRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    private String partyName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Direction direction;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RecordType recordType;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal principal;

    @Column(precision = 5, scale = 2)
    private BigDecimal interestRate;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal amountPaid = BigDecimal.ZERO;

    @Column(precision = 14, scale = 2)
    private BigDecimal amountLeft;

    @Column(precision = 14, scale = 2)
    private BigDecimal totalInterest;

    private Integer tenureMonths;

    @Column(precision = 14, scale = 2)
    private BigDecimal emiAmount;

    private LocalDate startDate;

    private LocalDate dueDate;

    private LocalDate settledDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.ACTIVE;

    private String note;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public FinanceRecord() {}

    public FinanceRecord(Long id, String title, String partyName, Direction direction, RecordType recordType,
                         BigDecimal principal, BigDecimal interestRate, BigDecimal amountPaid, BigDecimal amountLeft,
                         BigDecimal totalInterest, Integer tenureMonths, BigDecimal emiAmount, LocalDate startDate,
                         LocalDate dueDate, LocalDate settledDate, Status status, String note, LocalDateTime createdAt) {
        this.id = id;
        this.title = title;
        this.partyName = partyName;
        this.direction = direction;
        this.recordType = recordType;
        this.principal = principal;
        this.interestRate = interestRate;
        this.amountPaid = amountPaid;
        this.amountLeft = amountLeft;
        this.totalInterest = totalInterest;
        this.tenureMonths = tenureMonths;
        this.emiAmount = emiAmount;
        this.startDate = startDate;
        this.dueDate = dueDate;
        this.settledDate = settledDate;
        this.status = status;
        this.note = note;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getPartyName() { return partyName; }
    public void setPartyName(String partyName) { this.partyName = partyName; }
    public Direction getDirection() { return direction; }
    public void setDirection(Direction direction) { this.direction = direction; }
    public RecordType getRecordType() { return recordType; }
    public void setRecordType(RecordType recordType) { this.recordType = recordType; }
    public BigDecimal getPrincipal() { return principal; }
    public void setPrincipal(BigDecimal principal) { this.principal = principal; }
    public BigDecimal getInterestRate() { return interestRate; }
    public void setInterestRate(BigDecimal interestRate) { this.interestRate = interestRate; }
    public BigDecimal getAmountPaid() { return amountPaid; }
    public void setAmountPaid(BigDecimal amountPaid) { this.amountPaid = amountPaid; }
    public BigDecimal getAmountLeft() { return amountLeft; }
    public void setAmountLeft(BigDecimal amountLeft) { this.amountLeft = amountLeft; }
    public BigDecimal getTotalInterest() { return totalInterest; }
    public void setTotalInterest(BigDecimal totalInterest) { this.totalInterest = totalInterest; }
    public Integer getTenureMonths() { return tenureMonths; }
    public void setTenureMonths(Integer tenureMonths) { this.tenureMonths = tenureMonths; }
    public BigDecimal getEmiAmount() { return emiAmount; }
    public void setEmiAmount(BigDecimal emiAmount) { this.emiAmount = emiAmount; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public LocalDate getSettledDate() { return settledDate; }
    public void setSettledDate(LocalDate settledDate) { this.settledDate = settledDate; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static FinanceRecordBuilder builder() { return new FinanceRecordBuilder(); }

    public static class FinanceRecordBuilder {
        private Long id;
        private String title;
        private String partyName;
        private Direction direction;
        private RecordType recordType;
        private BigDecimal principal;
        private BigDecimal interestRate;
        private BigDecimal amountPaid = BigDecimal.ZERO;
        private BigDecimal amountLeft;
        private BigDecimal totalInterest;
        private Integer tenureMonths;
        private BigDecimal emiAmount;
        private LocalDate startDate;
        private LocalDate dueDate;
        private LocalDate settledDate;
        private Status status = Status.ACTIVE;
        private String note;
        private LocalDateTime createdAt;

        public FinanceRecordBuilder id(Long id) { this.id = id; return this; }
        public FinanceRecordBuilder title(String title) { this.title = title; return this; }
        public FinanceRecordBuilder partyName(String partyName) { this.partyName = partyName; return this; }
        public FinanceRecordBuilder direction(Direction direction) { this.direction = direction; return this; }
        public FinanceRecordBuilder recordType(RecordType recordType) { this.recordType = recordType; return this; }
        public FinanceRecordBuilder principal(BigDecimal principal) { this.principal = principal; return this; }
        public FinanceRecordBuilder interestRate(BigDecimal interestRate) { this.interestRate = interestRate; return this; }
        public FinanceRecordBuilder amountPaid(BigDecimal amountPaid) { this.amountPaid = amountPaid; return this; }
        public FinanceRecordBuilder amountLeft(BigDecimal amountLeft) { this.amountLeft = amountLeft; return this; }
        public FinanceRecordBuilder totalInterest(BigDecimal totalInterest) { this.totalInterest = totalInterest; return this; }
        public FinanceRecordBuilder tenureMonths(Integer tenureMonths) { this.tenureMonths = tenureMonths; return this; }
        public FinanceRecordBuilder emiAmount(BigDecimal emiAmount) { this.emiAmount = emiAmount; return this; }
        public FinanceRecordBuilder startDate(LocalDate startDate) { this.startDate = startDate; return this; }
        public FinanceRecordBuilder dueDate(LocalDate dueDate) { this.dueDate = dueDate; return this; }
        public FinanceRecordBuilder settledDate(LocalDate settledDate) { this.settledDate = settledDate; return this; }
        public FinanceRecordBuilder status(Status status) { this.status = status; return this; }
        public FinanceRecordBuilder note(String note) { this.note = note; return this; }
        public FinanceRecordBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public FinanceRecord build() {
            return new FinanceRecord(id, title, partyName, direction, recordType, principal, interestRate,
                    amountPaid, amountLeft, totalInterest, tenureMonths, emiAmount, startDate,
                    dueDate, settledDate, status, note, createdAt);
        }
    }
}
