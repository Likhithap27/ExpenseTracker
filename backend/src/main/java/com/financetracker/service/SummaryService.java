package com.financetracker.service;

import com.financetracker.dto.SummaryResponseDTO;
import com.financetracker.entity.Expense;
import com.financetracker.entity.FinanceRecord;
import com.financetracker.enums.Direction;
import com.financetracker.enums.Status;
import com.financetracker.repository.ExpenseRepository;
import com.financetracker.repository.FinanceRecordRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class SummaryService {

    private final FinanceRecordRepository financeRecordRepository;
    private final ExpenseRepository expenseRepository;
    private final FinanceRecordService financeRecordService;

    public SummaryService(FinanceRecordRepository financeRecordRepository,
                           ExpenseRepository expenseRepository,
                           FinanceRecordService financeRecordService) {
        this.financeRecordRepository = financeRecordRepository;
        this.expenseRepository = expenseRepository;
        this.financeRecordService = financeRecordService;
    }

    public SummaryResponseDTO getSummary() {
        List<FinanceRecord> payableRecords = financeRecordRepository.findByDirection(Direction.PAYABLE);
        BigDecimal totalPayable = payableRecords.stream()
                .filter(r -> r.getStatus() != Status.SETTLED)
                .map(r -> r.getAmountLeft() != null ? r.getAmountLeft() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<FinanceRecord> receivableRecords = financeRecordRepository.findByDirection(Direction.RECEIVABLE);
        BigDecimal totalReceivable = receivableRecords.stream()
                .filter(r -> r.getStatus() != Status.SETTLED)
                .map(r -> r.getAmountLeft() != null ? r.getAmountLeft() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        LocalDate today = LocalDate.now();
        LocalDate startOfMonth = today.withDayOfMonth(1);
        LocalDate endOfMonth = today.withDayOfMonth(today.lengthOfMonth());

        List<Expense> monthExpenses = expenseRepository.findByExpenseDateBetween(startOfMonth, endOfMonth);

        BigDecimal monthlyExpenses = monthExpenses.stream()
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, BigDecimal> expensesByCategory = monthExpenses.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getCategory().getName(),
                        Collectors.reducing(BigDecimal.ZERO, Expense::getAmount, BigDecimal::add)
                ));

        return SummaryResponseDTO.builder()
                .totalPayable(totalPayable)
                .totalReceivable(totalReceivable)
                .netPosition(totalReceivable.subtract(totalPayable))
                .monthlyExpenses(monthlyExpenses)
                .expensesByCategory(expensesByCategory)
                .overdueRecords(
                        financeRecordRepository.findByStatus(Status.OVERDUE).stream()
                                .map(financeRecordService::toDTO)
                                .toList()
                )
                .build();
    }
}
