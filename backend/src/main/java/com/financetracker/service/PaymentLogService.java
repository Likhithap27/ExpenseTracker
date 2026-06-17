package com.financetracker.service;

import com.financetracker.dto.PaymentLogRequestDTO;
import com.financetracker.dto.PaymentLogResponseDTO;
import com.financetracker.entity.FinanceRecord;
import com.financetracker.entity.PaymentLog;
import com.financetracker.enums.Status;
import com.financetracker.repository.FinanceRecordRepository;
import com.financetracker.repository.PaymentLogRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class PaymentLogService {

    private final PaymentLogRepository paymentLogRepository;
    private final FinanceRecordRepository financeRecordRepository;
    private final FinanceRecordService financeRecordService;

    public PaymentLogService(PaymentLogRepository paymentLogRepository,
                              FinanceRecordRepository financeRecordRepository,
                              FinanceRecordService financeRecordService) {
        this.paymentLogRepository = paymentLogRepository;
        this.financeRecordRepository = financeRecordRepository;
        this.financeRecordService = financeRecordService;
    }

    @Transactional
    public PaymentLogResponseDTO logPayment(PaymentLogRequestDTO dto) {
        FinanceRecord record = financeRecordService.getOrThrow(dto.getFinanceRecordId());

        PaymentLog saved = paymentLogRepository.save(
                PaymentLog.builder()
                        .financeRecord(record)
                        .amount(dto.getAmount())
                        .paymentDate(dto.getPaymentDate())
                        .paymentMode(dto.getPaymentMode())
                        .note(dto.getNote())
                        .build()
        );

        recalculateRecord(record);
        return toDTO(saved);
    }

    public List<PaymentLogResponseDTO> findByRecord(Long financeRecordId) {
        financeRecordService.getOrThrow(financeRecordId);
        return paymentLogRepository.findByFinanceRecordId(financeRecordId)
                .stream().map(this::toDTO).toList();
    }

    @Transactional
    public void deletePayment(Long id) {
        PaymentLog log = getOrThrow(id);
        FinanceRecord record = log.getFinanceRecord();
        paymentLogRepository.deleteById(id);
        paymentLogRepository.flush();
        recalculateRecord(record);
    }

    // Re-sums all remaining payments and updates amountPaid, amountLeft, and status.
    private void recalculateRecord(FinanceRecord record) {
        BigDecimal amountPaid = paymentLogRepository
                .findByFinanceRecordId(record.getId())
                .stream()
                .map(PaymentLog::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal amountLeft = record.getPrincipal().subtract(amountPaid);

        record.setAmountPaid(amountPaid);
        record.setAmountLeft(amountLeft);

        if (amountLeft.compareTo(BigDecimal.ZERO) <= 0) {
            record.setStatus(Status.SETTLED);
            record.setSettledDate(LocalDate.now());
        } else if (record.getStatus() == Status.SETTLED) {
            record.setStatus(Status.ACTIVE);
            record.setSettledDate(null);
        }

        financeRecordRepository.save(record);
    }

    private PaymentLog getOrThrow(Long id) {
        return paymentLogRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Payment log not found: " + id));
    }

    private PaymentLogResponseDTO toDTO(PaymentLog p) {
        return PaymentLogResponseDTO.builder()
                .id(p.getId())
                .amount(p.getAmount())
                .paymentDate(p.getPaymentDate())
                .paymentMode(p.getPaymentMode())
                .note(p.getNote())
                .createdAt(p.getCreatedAt())
                .build();
    }
}
