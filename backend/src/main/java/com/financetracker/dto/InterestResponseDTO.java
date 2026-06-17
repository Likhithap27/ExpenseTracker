package com.financetracker.dto;

import java.math.BigDecimal;

public class InterestResponseDTO {

    private BigDecimal totalInterest;
    private BigDecimal totalPayable;
    private BigDecimal monthlyEmi;
    private BigDecimal percentInterest;

    public InterestResponseDTO() {}

    public InterestResponseDTO(BigDecimal totalInterest, BigDecimal totalPayable,
                                BigDecimal monthlyEmi, BigDecimal percentInterest) {
        this.totalInterest = totalInterest;
        this.totalPayable = totalPayable;
        this.monthlyEmi = monthlyEmi;
        this.percentInterest = percentInterest;
    }

    public BigDecimal getTotalInterest() { return totalInterest; }
    public void setTotalInterest(BigDecimal totalInterest) { this.totalInterest = totalInterest; }
    public BigDecimal getTotalPayable() { return totalPayable; }
    public void setTotalPayable(BigDecimal totalPayable) { this.totalPayable = totalPayable; }
    public BigDecimal getMonthlyEmi() { return monthlyEmi; }
    public void setMonthlyEmi(BigDecimal monthlyEmi) { this.monthlyEmi = monthlyEmi; }
    public BigDecimal getPercentInterest() { return percentInterest; }
    public void setPercentInterest(BigDecimal percentInterest) { this.percentInterest = percentInterest; }

    public static InterestResponseDTOBuilder builder() { return new InterestResponseDTOBuilder(); }

    public static class InterestResponseDTOBuilder {
        private BigDecimal totalInterest;
        private BigDecimal totalPayable;
        private BigDecimal monthlyEmi;
        private BigDecimal percentInterest;

        public InterestResponseDTOBuilder totalInterest(BigDecimal v) { this.totalInterest = v; return this; }
        public InterestResponseDTOBuilder totalPayable(BigDecimal v) { this.totalPayable = v; return this; }
        public InterestResponseDTOBuilder monthlyEmi(BigDecimal v) { this.monthlyEmi = v; return this; }
        public InterestResponseDTOBuilder percentInterest(BigDecimal v) { this.percentInterest = v; return this; }
        public InterestResponseDTO build() { return new InterestResponseDTO(totalInterest, totalPayable, monthlyEmi, percentInterest); }
    }
}
