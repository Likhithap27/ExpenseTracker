package com.financetracker.dto;

import com.financetracker.enums.Direction;
import com.financetracker.enums.RecordType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public class FinanceRecordRequestDTO {

    @NotBlank(message = "Title is required")
    private String title;

    private String partyName;

    @NotNull(message = "Direction is required")
    private Direction direction;

    @NotNull(message = "Record type is required")
    private RecordType recordType;

    @NotNull(message = "Principal is required")
    private BigDecimal principal;

    private BigDecimal interestRate;

    private Integer tenureMonths;

    private LocalDate startDate;

    private LocalDate dueDate;

    private String note;

    public FinanceRecordRequestDTO() {}

    public FinanceRecordRequestDTO(String title, String partyName, Direction direction, RecordType recordType,
                                    BigDecimal principal, BigDecimal interestRate, Integer tenureMonths,
                                    LocalDate startDate, LocalDate dueDate, String note) {
        this.title = title;
        this.partyName = partyName;
        this.direction = direction;
        this.recordType = recordType;
        this.principal = principal;
        this.interestRate = interestRate;
        this.tenureMonths = tenureMonths;
        this.startDate = startDate;
        this.dueDate = dueDate;
        this.note = note;
    }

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
    public Integer getTenureMonths() { return tenureMonths; }
    public void setTenureMonths(Integer tenureMonths) { this.tenureMonths = tenureMonths; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
