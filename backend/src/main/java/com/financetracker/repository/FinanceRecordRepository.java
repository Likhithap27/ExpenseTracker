package com.financetracker.repository;

import com.financetracker.entity.FinanceRecord;
import com.financetracker.enums.Direction;
import com.financetracker.enums.Status;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FinanceRecordRepository extends JpaRepository<FinanceRecord, Long> {

    List<FinanceRecord> findByDirection(Direction direction);

    List<FinanceRecord> findByStatus(Status status);

    List<FinanceRecord> findByDirectionAndStatus(Direction direction, Status status);
}
