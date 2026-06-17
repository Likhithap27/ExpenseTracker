package com.financetracker.repository;

import com.financetracker.entity.PaymentLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PaymentLogRepository extends JpaRepository<PaymentLog, Long> {

    List<PaymentLog> findByFinanceRecordId(Long financeRecordId);
}
