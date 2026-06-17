package com.financetracker.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class SummaryResponseDTO {

    private BigDecimal totalPayable;
    private BigDecimal totalReceivable;
    private BigDecimal netPosition;
    private BigDecimal monthlyExpenses;
    private Map<String, BigDecimal> expensesByCategory;
    private List<FinanceRecordResponseDTO> overdueRecords;

    public SummaryResponseDTO() {}

    public SummaryResponseDTO(BigDecimal totalPayable, BigDecimal totalReceivable, BigDecimal netPosition,
                               BigDecimal monthlyExpenses, Map<String, BigDecimal> expensesByCategory,
                               List<FinanceRecordResponseDTO> overdueRecords) {
        this.totalPayable = totalPayable;
        this.totalReceivable = totalReceivable;
        this.netPosition = netPosition;
        this.monthlyExpenses = monthlyExpenses;
        this.expensesByCategory = expensesByCategory;
        this.overdueRecords = overdueRecords;
    }

    public BigDecimal getTotalPayable() { return totalPayable; }
    public void setTotalPayable(BigDecimal totalPayable) { this.totalPayable = totalPayable; }
    public BigDecimal getTotalReceivable() { return totalReceivable; }
    public void setTotalReceivable(BigDecimal totalReceivable) { this.totalReceivable = totalReceivable; }
    public BigDecimal getNetPosition() { return netPosition; }
    public void setNetPosition(BigDecimal netPosition) { this.netPosition = netPosition; }
    public BigDecimal getMonthlyExpenses() { return monthlyExpenses; }
    public void setMonthlyExpenses(BigDecimal monthlyExpenses) { this.monthlyExpenses = monthlyExpenses; }
    public Map<String, BigDecimal> getExpensesByCategory() { return expensesByCategory; }
    public void setExpensesByCategory(Map<String, BigDecimal> expensesByCategory) { this.expensesByCategory = expensesByCategory; }
    public List<FinanceRecordResponseDTO> getOverdueRecords() { return overdueRecords; }
    public void setOverdueRecords(List<FinanceRecordResponseDTO> overdueRecords) { this.overdueRecords = overdueRecords; }

    public static SummaryResponseDTOBuilder builder() { return new SummaryResponseDTOBuilder(); }

    public static class SummaryResponseDTOBuilder {
        private BigDecimal totalPayable;
        private BigDecimal totalReceivable;
        private BigDecimal netPosition;
        private BigDecimal monthlyExpenses;
        private Map<String, BigDecimal> expensesByCategory;
        private List<FinanceRecordResponseDTO> overdueRecords;

        public SummaryResponseDTOBuilder totalPayable(BigDecimal v) { this.totalPayable = v; return this; }
        public SummaryResponseDTOBuilder totalReceivable(BigDecimal v) { this.totalReceivable = v; return this; }
        public SummaryResponseDTOBuilder netPosition(BigDecimal v) { this.netPosition = v; return this; }
        public SummaryResponseDTOBuilder monthlyExpenses(BigDecimal v) { this.monthlyExpenses = v; return this; }
        public SummaryResponseDTOBuilder expensesByCategory(Map<String, BigDecimal> m) { this.expensesByCategory = m; return this; }
        public SummaryResponseDTOBuilder overdueRecords(List<FinanceRecordResponseDTO> l) { this.overdueRecords = l; return this; }
        public SummaryResponseDTO build() {
            return new SummaryResponseDTO(totalPayable, totalReceivable, netPosition, monthlyExpenses, expensesByCategory, overdueRecords);
        }
    }
}
