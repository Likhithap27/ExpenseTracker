package com.financetracker.dto;

import com.financetracker.enums.Direction;
import com.financetracker.enums.RecordType;
import com.financetracker.enums.Status;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class FinanceRecordResponseDTO {

    private Long id;
    private String title;
    private String partyName;
    private Direction direction;
    private RecordType recordType;
    private BigDecimal principal;
    private BigDecimal interestRate;
    private BigDecimal amountPaid;
    private BigDecimal amountLeft;
    private BigDecimal totalInterest;
    private Integer tenureMonths;
    private BigDecimal emiAmount;
    private LocalDate startDate;
    private LocalDate dueDate;
    private LocalDate settledDate;
    private Status status;
    private String note;
    private LocalDateTime createdAt;
    private BigDecimal percentagePaid;
    private BigDecimal accruedInterest;
    private BigDecimal totalOutstanding;
    private Long daysElapsed;

    public FinanceRecordResponseDTO() {}

    public FinanceRecordResponseDTO(Long id, String title, String partyName, Direction direction, RecordType recordType,
                                     BigDecimal principal, BigDecimal interestRate, BigDecimal amountPaid,
                                     BigDecimal amountLeft, BigDecimal totalInterest, Integer tenureMonths,
                                     BigDecimal emiAmount, LocalDate startDate, LocalDate dueDate, LocalDate settledDate,
                                     Status status, String note, LocalDateTime createdAt, BigDecimal percentagePaid,
                                     BigDecimal accruedInterest, BigDecimal totalOutstanding, Long daysElapsed) {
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
        this.percentagePaid = percentagePaid;
        this.accruedInterest = accruedInterest;
        this.totalOutstanding = totalOutstanding;
        this.daysElapsed = daysElapsed;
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
    public BigDecimal getPercentagePaid() { return percentagePaid; }
    public void setPercentagePaid(BigDecimal percentagePaid) { this.percentagePaid = percentagePaid; }
    public BigDecimal getAccruedInterest() { return accruedInterest; }
    public void setAccruedInterest(BigDecimal accruedInterest) { this.accruedInterest = accruedInterest; }
    public BigDecimal getTotalOutstanding() { return totalOutstanding; }
    public void setTotalOutstanding(BigDecimal totalOutstanding) { this.totalOutstanding = totalOutstanding; }
    public Long getDaysElapsed() { return daysElapsed; }
    public void setDaysElapsed(Long daysElapsed) { this.daysElapsed = daysElapsed; }

    public static FinanceRecordResponseDTOBuilder builder() { return new FinanceRecordResponseDTOBuilder(); }

    public static class FinanceRecordResponseDTOBuilder {
        private Long id;
        private String title;
        private String partyName;
        private Direction direction;
        private RecordType recordType;
        private BigDecimal principal;
        private BigDecimal interestRate;
        private BigDecimal amountPaid;
        private BigDecimal amountLeft;
        private BigDecimal totalInterest;
        private Integer tenureMonths;
        private BigDecimal emiAmount;
        private LocalDate startDate;
        private LocalDate dueDate;
        private LocalDate settledDate;
        private Status status;
        private String note;
        private LocalDateTime createdAt;
        private BigDecimal percentagePaid;
        private BigDecimal accruedInterest;
        private BigDecimal totalOutstanding;
        private Long daysElapsed;

        public FinanceRecordResponseDTOBuilder id(Long id) { this.id = id; return this; }
        public FinanceRecordResponseDTOBuilder title(String title) { this.title = title; return this; }
        public FinanceRecordResponseDTOBuilder partyName(String p) { this.partyName = p; return this; }
        public FinanceRecordResponseDTOBuilder direction(Direction d) { this.direction = d; return this; }
        public FinanceRecordResponseDTOBuilder recordType(RecordType r) { this.recordType = r; return this; }
        public FinanceRecordResponseDTOBuilder principal(BigDecimal p) { this.principal = p; return this; }
        public FinanceRecordResponseDTOBuilder interestRate(BigDecimal r) { this.interestRate = r; return this; }
        public FinanceRecordResponseDTOBuilder amountPaid(BigDecimal a) { this.amountPaid = a; return this; }
        public FinanceRecordResponseDTOBuilder amountLeft(BigDecimal a) { this.amountLeft = a; return this; }
        public FinanceRecordResponseDTOBuilder totalInterest(BigDecimal t) { this.totalInterest = t; return this; }
        public FinanceRecordResponseDTOBuilder tenureMonths(Integer t) { this.tenureMonths = t; return this; }
        public FinanceRecordResponseDTOBuilder emiAmount(BigDecimal e) { this.emiAmount = e; return this; }
        public FinanceRecordResponseDTOBuilder startDate(LocalDate d) { this.startDate = d; return this; }
        public FinanceRecordResponseDTOBuilder dueDate(LocalDate d) { this.dueDate = d; return this; }
        public FinanceRecordResponseDTOBuilder settledDate(LocalDate d) { this.settledDate = d; return this; }
        public FinanceRecordResponseDTOBuilder status(Status s) { this.status = s; return this; }
        public FinanceRecordResponseDTOBuilder note(String note) { this.note = note; return this; }
        public FinanceRecordResponseDTOBuilder createdAt(LocalDateTime t) { this.createdAt = t; return this; }
        public FinanceRecordResponseDTOBuilder percentagePaid(BigDecimal p) { this.percentagePaid = p; return this; }
        public FinanceRecordResponseDTOBuilder accruedInterest(BigDecimal v) { this.accruedInterest = v; return this; }
        public FinanceRecordResponseDTOBuilder totalOutstanding(BigDecimal v) { this.totalOutstanding = v; return this; }
        public FinanceRecordResponseDTOBuilder daysElapsed(Long v) { this.daysElapsed = v; return this; }

        public FinanceRecordResponseDTO build() {
            return new FinanceRecordResponseDTO(id, title, partyName, direction, recordType, principal, interestRate,
                    amountPaid, amountLeft, totalInterest, tenureMonths, emiAmount, startDate, dueDate,
                    settledDate, status, note, createdAt, percentagePaid, accruedInterest, totalOutstanding, daysElapsed);
        }
    }
}
