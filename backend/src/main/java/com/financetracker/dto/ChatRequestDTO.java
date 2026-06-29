package com.financetracker.dto;

import java.util.List;

public class ChatRequestDTO {
    private String message;
    private List<ChatMessageDTO> history;

    public ChatRequestDTO() {}

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public List<ChatMessageDTO> getHistory() { return history; }
    public void setHistory(List<ChatMessageDTO> history) { this.history = history; }
}
