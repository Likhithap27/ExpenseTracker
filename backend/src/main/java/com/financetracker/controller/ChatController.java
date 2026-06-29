package com.financetracker.controller;

import com.financetracker.dto.ChatRequestDTO;
import com.financetracker.dto.ChatResponseDTO;
import com.financetracker.service.ChatService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping
    public ResponseEntity<ChatResponseDTO> chat(@RequestBody ChatRequestDTO request) {
        String reply = chatService.chat(request.getMessage(), request.getHistory());
        return ResponseEntity.ok(new ChatResponseDTO(reply));
    }
}
