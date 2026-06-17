package com.financetracker.controller;

import com.financetracker.dto.FinanceRecordRequestDTO;
import com.financetracker.dto.FinanceRecordResponseDTO;
import com.financetracker.enums.Direction;
import com.financetracker.enums.Status;
import com.financetracker.service.FinanceRecordService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/finance")
public class FinanceRecordController {

    private final FinanceRecordService financeRecordService;

    public FinanceRecordController(FinanceRecordService financeRecordService) {
        this.financeRecordService = financeRecordService;
    }

    @PostMapping
    public ResponseEntity<FinanceRecordResponseDTO> create(@Valid @RequestBody FinanceRecordRequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(financeRecordService.createRecord(dto));
    }

    @GetMapping
    public ResponseEntity<List<FinanceRecordResponseDTO>> listAll(
            @RequestParam(required = false) Direction direction,
            @RequestParam(required = false) Status status) {
        return ResponseEntity.ok(financeRecordService.listAll(direction, status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FinanceRecordResponseDTO> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(financeRecordService.findById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FinanceRecordResponseDTO> update(
            @PathVariable Long id,
            @Valid @RequestBody FinanceRecordRequestDTO dto) {
        return ResponseEntity.ok(financeRecordService.updateRecord(id, dto));
    }

    @PutMapping("/{id}/settle")
    public ResponseEntity<FinanceRecordResponseDTO> settle(@PathVariable Long id) {
        return ResponseEntity.ok(financeRecordService.markSettled(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        financeRecordService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
