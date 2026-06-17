package com.financetracker.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class InterestRequestDTO {

    @NotNull(message = "Principal is required")
    private BigDecimal principal;

    @NotNull(message = "Annual rate is required")
    private BigDecimal annualRate;

    @NotNull(message = "Tenure in months is required")
    private Integer tenureMonths;

    @NotBlank(message = "Type is required")
    private String type;

    public InterestRequestDTO() {}

    public InterestRequestDTO(BigDecimal principal, BigDecimal annualRate, Integer tenureMonths, String type) {
        this.principal = principal;
        this.annualRate = annualRate;
        this.tenureMonths = tenureMonths;
        this.type = type;
    }

    public BigDecimal getPrincipal() { return principal; }
    public void setPrincipal(BigDecimal principal) { this.principal = principal; }
    public BigDecimal getAnnualRate() { return annualRate; }
    public void setAnnualRate(BigDecimal annualRate) { this.annualRate = annualRate; }
    public Integer getTenureMonths() { return tenureMonths; }
    public void setTenureMonths(Integer tenureMonths) { this.tenureMonths = tenureMonths; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
}
