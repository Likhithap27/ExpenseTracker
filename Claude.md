# Finance Tracker

Monorepo with two folders: backend/ and frontend/

## Backend
- Spring Boot 3, Java 17, Maven
- PostgreSQL via Spring Data JPA
- Package: com.financetracker
- Runs on port 8080

## Frontend
- React 18 with Vite
- Calls backend at http://localhost:8080/api/v1
- Runs on port 5173

## Modules
- expense: daily spending with categories
- finance: PAYABLE (loans/EMIs/credit cards) + RECEIVABLE (money lent out)
- payment_log: payments against a finance record
- summary: dashboard totals and net position

## Database tables
category, expense, finance_record, payment_log
finance_record.direction = PAYABLE | RECEIVABLE
finance_record.status = ACTIVE | OVERDUE | SETTLED