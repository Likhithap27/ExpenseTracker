package com.financetracker.controller;

import com.financetracker.dto.PaymentLogRequestDTO;
import com.financetracker.dto.PaymentLogResponseDTO;
import com.financetracker.service.PaymentLogService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/payments")
public class PaymentLogController {

    private final PaymentLogService paymentLogService;

    public PaymentLogController(PaymentLogService paymentLogService) {
        this.paymentLogService = paymentLogService;
    }

    @PostMapping
    public ResponseEntity<PaymentLogResponseDTO> logPayment(@Valid @RequestBody PaymentLogRequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(paymentLogService.logPayment(dto));
    }

    @GetMapping("/record/{financeRecordId}")
    public ResponseEntity<List<PaymentLogResponseDTO>> listByRecord(@PathVariable Long financeRecordId) {
        return ResponseEntity.ok(paymentLogService.findByRecord(financeRecordId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        paymentLogService.deletePayment(id);
        return ResponseEntity.noContent().build();
    }
}
