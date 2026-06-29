package com.financetracker.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.financetracker.dto.ChatMessageDTO;
import com.financetracker.dto.FinanceRecordResponseDTO;
import com.financetracker.dto.SummaryResponseDTO;
import com.financetracker.entity.Expense;
import com.financetracker.entity.FinanceRecord;
import com.financetracker.enums.Direction;
import com.financetracker.enums.Status;
import com.financetracker.repository.ExpenseRepository;
import com.financetracker.repository.FinanceRecordRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDate;
import java.util.*;

@Service
public class ChatService {

    @Value("${groq.api-key}")
    private String apiKey;

    private final SummaryService summaryService;
    private final ExpenseRepository expenseRepository;
    private final FinanceRecordRepository financeRecordRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newHttpClient();

    private static final String GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
    private static final String MODEL = "llama-3.1-8b-instant";

    public ChatService(SummaryService summaryService,
                       ExpenseRepository expenseRepository,
                       FinanceRecordRepository financeRecordRepository) {
        this.summaryService = summaryService;
        this.expenseRepository = expenseRepository;
        this.financeRecordRepository = financeRecordRepository;
    }

    public String chat(String userMessage, List<ChatMessageDTO> history) {
        try {
            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", buildSystemPrompt(buildFinancialContext())));

            if (history != null) {
                for (ChatMessageDTO msg : history) {
                    messages.add(Map.of("role", msg.getRole(), "content", msg.getContent()));
                }
            }
            messages.add(Map.of("role", "user", "content", userMessage));

            Map<String, Object> requestBody = new LinkedHashMap<>();
            requestBody.put("model", MODEL);
            requestBody.put("max_tokens", 1024);
            requestBody.put("messages", messages);

            String jsonBody = objectMapper.writeValueAsString(requestBody);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(GROQ_URL))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                throw new RuntimeException("Groq API error " + response.statusCode() + ": " + response.body());
            }

            Map<?, ?> responseMap = objectMapper.readValue(response.body(), Map.class);
            List<?> choices = (List<?>) responseMap.get("choices");
            Map<?, ?> choice = (Map<?, ?>) choices.get(0);
            Map<?, ?> message = (Map<?, ?>) choice.get("message");
            return (String) message.get("content");

        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Chat failed: " + e.getMessage(), e);
        }
    }

    private String buildFinancialContext() {
        SummaryResponseDTO summary = summaryService.getSummary();
        StringBuilder sb = new StringBuilder();

        sb.append("=== FINANCIAL SUMMARY ===\n");
        sb.append("Total Payable (active loans/EMIs/credit cards): Rs.").append(summary.getTotalPayable()).append("\n");
        sb.append("Total Receivable (money lent out, active): Rs.").append(summary.getTotalReceivable()).append("\n");
        sb.append("Net Position (receivable - payable): Rs.").append(summary.getNetPosition()).append("\n");
        sb.append("Monthly Expenses (current month): Rs.").append(summary.getMonthlyExpenses()).append("\n");

        if (summary.getExpensesByCategory() != null && !summary.getExpensesByCategory().isEmpty()) {
            sb.append("\nThis month's expenses by category:\n");
            summary.getExpensesByCategory().forEach((cat, amt) ->
                    sb.append("  ").append(cat).append(": Rs.").append(amt).append("\n"));
        }

        if (summary.getOverdueRecords() != null && !summary.getOverdueRecords().isEmpty()) {
            sb.append("\nOverdue Records:\n");
            for (FinanceRecordResponseDTO r : summary.getOverdueRecords()) {
                sb.append("  - ").append(r.getTitle())
                  .append(" | Party: ").append(r.getPartyName())
                  .append(" | Remaining: Rs.").append(r.getAmountLeft())
                  .append(" | Due: ").append(r.getDueDate()).append("\n");
            }
        }

        List<FinanceRecord> activePayable = financeRecordRepository.findByDirectionAndStatus(Direction.PAYABLE, Status.ACTIVE);
        if (!activePayable.isEmpty()) {
            sb.append("\n=== ACTIVE PAYABLE RECORDS (Loans / EMIs / Credit Cards) ===\n");
            for (FinanceRecord r : activePayable) {
                sb.append("  - ").append(r.getTitle())
                  .append(" | Party: ").append(r.getPartyName() != null ? r.getPartyName() : "N/A")
                  .append(" | Type: ").append(r.getRecordType())
                  .append(" | Principal: Rs.").append(r.getPrincipal())
                  .append(" | Remaining: Rs.").append(r.getAmountLeft());
                if (r.getEmiAmount() != null) sb.append(" | EMI: Rs.").append(r.getEmiAmount());
                if (r.getDueDate() != null) sb.append(" | Due: ").append(r.getDueDate());
                sb.append("\n");
            }
        }

        List<FinanceRecord> activeReceivable = financeRecordRepository.findByDirectionAndStatus(Direction.RECEIVABLE, Status.ACTIVE);
        if (!activeReceivable.isEmpty()) {
            sb.append("\n=== ACTIVE RECEIVABLE RECORDS (Money Lent Out) ===\n");
            for (FinanceRecord r : activeReceivable) {
                sb.append("  - ").append(r.getTitle())
                  .append(" | Party: ").append(r.getPartyName() != null ? r.getPartyName() : "N/A")
                  .append(" | Principal: Rs.").append(r.getPrincipal())
                  .append(" | Remaining: Rs.").append(r.getAmountLeft());
                if (r.getDueDate() != null) sb.append(" | Due: ").append(r.getDueDate());
                sb.append("\n");
            }
        }

        LocalDate today = LocalDate.now();
        List<Expense> recentExpenses = expenseRepository.findByExpenseDateBetween(today.minusDays(30), today);
        if (!recentExpenses.isEmpty()) {
            sb.append("\n=== RECENT EXPENSES (Last 30 days) ===\n");
            for (Expense e : recentExpenses) {
                sb.append("  - ").append(e.getExpenseDate())
                  .append(" | ").append(e.getCategory().getName())
                  .append(": Rs.").append(e.getAmount());
                if (e.getNote() != null && !e.getNote().isBlank()) {
                    sb.append(" (").append(e.getNote()).append(")");
                }
                sb.append("\n");
            }
        }

        return sb.toString();
    }

    private String buildSystemPrompt(String context) {
        return "You are a helpful personal finance assistant for a Finance Tracker app. " +
               "You have real-time access to the user's financial data fetched from the database. " +
               "Answer questions about their expenses, loans, EMIs, money lent, and overall financial health. " +
               "Be concise, friendly, and use Rs. for Indian Rupee amounts. " +
               "Today's date is " + LocalDate.now() + ".\n\n" +
               "Current financial data:\n\n" + context;
    }
}
