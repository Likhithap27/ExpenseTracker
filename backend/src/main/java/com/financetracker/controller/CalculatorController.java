package com.financetracker.controller;

import com.financetracker.dto.InterestRequestDTO;
import com.financetracker.dto.InterestResponseDTO;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;

@RestController
@RequestMapping("/api/v1/calculator")
public class CalculatorController {

    @PostMapping("/interest")
    public ResponseEntity<InterestResponseDTO> calculateInterest(@Valid @RequestBody InterestRequestDTO dto) {
        BigDecimal principal = dto.getPrincipal();
        BigDecimal annualRate = dto.getAnnualRate();
        int tenure = dto.getTenureMonths();

        BigDecimal totalInterest = switch (dto.getType().toUpperCase()) {
            case "SIMPLE" -> calculateSimple(principal, annualRate, tenure);
            case "COMPOUND" -> calculateCompound(principal, annualRate, tenure);
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "type must be SIMPLE or COMPOUND");
        };

        BigDecimal totalPayable = principal.add(totalInterest).setScale(2, RoundingMode.HALF_UP);
        BigDecimal monthlyEmi = totalPayable.divide(BigDecimal.valueOf(tenure), 2, RoundingMode.HALF_UP);
        BigDecimal percentInterest = totalInterest
                .divide(principal, 4, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100))
                .setScale(2, RoundingMode.HALF_UP);

        return ResponseEntity.ok(InterestResponseDTO.builder()
                .totalInterest(totalInterest.setScale(2, RoundingMode.HALF_UP))
                .totalPayable(totalPayable)
                .monthlyEmi(monthlyEmi)
                .percentInterest(percentInterest)
                .build());
    }

    // principal * rate * tenure / (12 * 100)
    private BigDecimal calculateSimple(BigDecimal principal, BigDecimal annualRate, int tenure) {
        return principal
                .multiply(annualRate)
                .multiply(BigDecimal.valueOf(tenure))
                .divide(BigDecimal.valueOf(12 * 100), 2, RoundingMode.HALF_UP);
    }

    // principal * (1 + rate/12/100)^tenure - principal
    private BigDecimal calculateCompound(BigDecimal principal, BigDecimal annualRate, int tenure) {
        double r = annualRate.doubleValue() / 12.0 / 100.0;
        double compounded = principal.doubleValue() * Math.pow(1 + r, tenure);
        return BigDecimal.valueOf(compounded)
                .subtract(principal)
                .setScale(2, RoundingMode.HALF_UP);
    }
}
