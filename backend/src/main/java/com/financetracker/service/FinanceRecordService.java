package com.financetracker.service;

import com.financetracker.dto.FinanceRecordRequestDTO;
import com.financetracker.dto.FinanceRecordResponseDTO;
import com.financetracker.entity.FinanceRecord;
import com.financetracker.enums.Direction;
import com.financetracker.enums.Status;
import com.financetracker.repository.FinanceRecordRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class FinanceRecordService {

    private final FinanceRecordRepository financeRecordRepository;

    public FinanceRecordService(FinanceRecordRepository financeRecordRepository) {
        this.financeRecordRepository = financeRecordRepository;
    }

    public FinanceRecordResponseDTO createRecord(FinanceRecordRequestDTO dto) {
        BigDecimal emiAmount = calculateEmi(dto.getPrincipal(), dto.getInterestRate(), dto.getTenureMonths());
        BigDecimal totalInterest = calculateTotalInterest(emiAmount, dto.getPrincipal(), dto.getTenureMonths());

        FinanceRecord saved = financeRecordRepository.save(
                FinanceRecord.builder()
                        .title(dto.getTitle())
                        .partyName(dto.getPartyName())
                        .direction(dto.getDirection())
                        .recordType(dto.getRecordType())
                        .principal(dto.getPrincipal())
                        .interestRate(dto.getInterestRate())
                        .amountPaid(BigDecimal.ZERO)
                        .amountLeft(dto.getPrincipal())
                        .totalInterest(totalInterest)
                        .tenureMonths(dto.getTenureMonths())
                        .emiAmount(emiAmount)
                        .startDate(dto.getStartDate())
                        .dueDate(dto.getDueDate())
                        .status(Status.ACTIVE)
                        .note(dto.getNote())
                        .build()
        );
        return toDTO(saved);
    }

    public List<FinanceRecordResponseDTO> listAll(Direction direction, Status status) {
        List<FinanceRecord> records;

        if (direction != null && status != null) {
            records = financeRecordRepository.findByDirectionAndStatus(direction, status);
        } else if (direction != null) {
            records = financeRecordRepository.findByDirection(direction);
        } else if (status != null) {
            records = financeRecordRepository.findByStatus(status);
        } else {
            records = financeRecordRepository.findAll();
        }

        return records.stream().map(this::toDTO).toList();
    }

    public FinanceRecordResponseDTO findById(Long id) {
        return toDTO(getOrThrow(id));
    }

    public FinanceRecordResponseDTO updateRecord(Long id, FinanceRecordRequestDTO dto) {
        FinanceRecord record = getOrThrow(id);

        BigDecimal emiAmount = calculateEmi(dto.getPrincipal(), dto.getInterestRate(), dto.getTenureMonths());
        BigDecimal totalInterest = calculateTotalInterest(emiAmount, dto.getPrincipal(), dto.getTenureMonths());

        record.setTitle(dto.getTitle());
        record.setPartyName(dto.getPartyName());
        record.setDirection(dto.getDirection());
        record.setRecordType(dto.getRecordType());
        record.setPrincipal(dto.getPrincipal());
        record.setInterestRate(dto.getInterestRate());
        record.setAmountLeft(dto.getPrincipal().subtract(record.getAmountPaid()));
        record.setTotalInterest(totalInterest);
        record.setTenureMonths(dto.getTenureMonths());
        record.setEmiAmount(emiAmount);
        record.setStartDate(dto.getStartDate());
        record.setDueDate(dto.getDueDate());
        record.setNote(dto.getNote());

        return toDTO(financeRecordRepository.save(record));
    }

    public FinanceRecordResponseDTO markSettled(Long id) {
        FinanceRecord record = getOrThrow(id);
        record.setStatus(Status.SETTLED);
        record.setSettledDate(LocalDate.now());
        return toDTO(financeRecordRepository.save(record));
    }

    public void delete(Long id) {
        getOrThrow(id);
        financeRecordRepository.deleteById(id);
    }

    public FinanceRecord getOrThrow(Long id) {
        return financeRecordRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Finance record not found: " + id));
    }

    // P * r * (1+r)^n / ((1+r)^n - 1), r = annualRate/12/100
    private BigDecimal calculateEmi(BigDecimal principal, BigDecimal annualRate, Integer tenureMonths) {
        if (tenureMonths == null || tenureMonths == 0 || principal == null) return null;
        if (annualRate == null || annualRate.compareTo(BigDecimal.ZERO) == 0) {
            return principal.divide(BigDecimal.valueOf(tenureMonths), 2, RoundingMode.HALF_UP);
        }
        double r = annualRate.doubleValue() / 12.0 / 100.0;
        double n = tenureMonths;
        double p = principal.doubleValue();
        double power = Math.pow(1 + r, n);
        double emi = p * r * power / (power - 1);
        return BigDecimal.valueOf(emi).setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal calculateTotalInterest(BigDecimal emiAmount, BigDecimal principal, Integer tenureMonths) {
        if (emiAmount == null || tenureMonths == null || principal == null) return BigDecimal.ZERO;
        return emiAmount.multiply(BigDecimal.valueOf(tenureMonths))
                .subtract(principal)
                .setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal percentagePaid(BigDecimal amountPaid, BigDecimal principal) {
        if (principal == null || principal.compareTo(BigDecimal.ZERO) == 0) return BigDecimal.ZERO;
        return amountPaid
                .divide(principal, 4, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100))
                .setScale(2, RoundingMode.HALF_UP);
    }

    public FinanceRecordResponseDTO toDTO(FinanceRecord r) {
        LocalDate effectiveStart = r.getStartDate() != null ? r.getStartDate()
                : (r.getCreatedAt() != null ? r.getCreatedAt().toLocalDate() : LocalDate.now());
        long daysElapsed = ChronoUnit.DAYS.between(effectiveStart, LocalDate.now());
        BigDecimal accruedInterest = calculateAccruedInterest(r.getPrincipal(), r.getInterestRate(), daysElapsed);
        BigDecimal amountPaid = r.getAmountPaid() != null ? r.getAmountPaid() : BigDecimal.ZERO;
        BigDecimal totalOutstanding = r.getPrincipal().add(accruedInterest).subtract(amountPaid)
                .max(BigDecimal.ZERO);

        return FinanceRecordResponseDTO.builder()
                .id(r.getId())
                .title(r.getTitle())
                .partyName(r.getPartyName())
                .direction(r.getDirection())
                .recordType(r.getRecordType())
                .principal(r.getPrincipal())
                .interestRate(r.getInterestRate())
                .amountPaid(amountPaid)
                .amountLeft(r.getAmountLeft())
                .totalInterest(r.getTotalInterest())
                .tenureMonths(r.getTenureMonths())
                .emiAmount(r.getEmiAmount())
                .startDate(r.getStartDate())
                .dueDate(r.getDueDate())
                .settledDate(r.getSettledDate())
                .status(r.getStatus())
                .note(r.getNote())
                .createdAt(r.getCreatedAt())
                .percentagePaid(percentagePaid(amountPaid, r.getPrincipal()))
                .accruedInterest(accruedInterest)
                .totalOutstanding(totalOutstanding)
                .daysElapsed(daysElapsed)
                .build();
    }

    // Simple interest: P * r * t / (12 * 100), t in months derived from days
    private BigDecimal calculateAccruedInterest(BigDecimal principal, BigDecimal annualRate, long days) {
        if (principal == null || annualRate == null || annualRate.compareTo(BigDecimal.ZERO) == 0 || days <= 0) {
            return BigDecimal.ZERO;
        }
        double months = days / 30.4375;
        double interest = principal.doubleValue() * annualRate.doubleValue() * months / (12.0 * 100.0);
        return BigDecimal.valueOf(interest).setScale(2, RoundingMode.HALF_UP);
    }
}
