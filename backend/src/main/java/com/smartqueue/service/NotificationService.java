package com.smartqueue.service;

import com.smartqueue.dto.NotificationResponse;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.model.Notification;
import com.smartqueue.model.Service;
import com.smartqueue.model.Token;
import com.smartqueue.model.TokenStatus;
import com.smartqueue.model.User;
import com.smartqueue.repository.NotificationRepository;
import com.smartqueue.repository.TokenRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final TokenRepository tokenRepository;

    public NotificationService(NotificationRepository notificationRepository, TokenRepository tokenRepository) {
        this.notificationRepository = notificationRepository;
        this.tokenRepository = tokenRepository;
    }

    @Value("${app.queue.near-turn-threshold:3}")
    private int nearTurnThreshold;

    @Transactional
    public void notifyNearTurnTokens(Long serviceId, Service service) {
        List<Token> waitingTokens = tokenRepository
                .findByServiceIdAndStatusOrderByCreatedAtAsc(serviceId, TokenStatus.WAITING);

        for (int i = 0; i < Math.min(waitingTokens.size(), nearTurnThreshold); i++) {
            Token token = waitingTokens.get(i);
            String message = "Your token " + token.getTokenNumber() + " is coming soon.";
            if (!notificationRepository.existsByUserIdAndTokenIdAndMessagePattern(
                    token.getUser().getId(), token.getId(), "%coming soon%")) {
                createNotification(token.getUser(), token, message);
            }
        }
    }

    @Transactional
    public void notifyQueueDelay(Long serviceId, Service service, int avgServiceMinutes) {
        tokenRepository.findFirstByServiceIdAndStatusOrderByCreatedAtDesc(serviceId, TokenStatus.SERVING)
                .ifPresent(serving -> {
                    if (serving.getCalledAt() == null) {
                        return;
                    }
                    long minutesServing = java.time.Duration.between(serving.getCalledAt(), java.time.LocalDateTime.now()).toMinutes();
                    if (minutesServing <= avgServiceMinutes * 2L) {
                        return;
                    }

                    // The person currently being served is already occupied; the delay matters
                    // to the people waiting, so notify the next few waiting tokens instead.
                    List<Token> waitingTokens = tokenRepository
                            .findByServiceIdAndStatusOrderByCreatedAtAsc(serviceId, TokenStatus.WAITING);
                    String message = "The queue for " + service.getServiceName()
                            + " is experiencing delays. Thank you for your patience.";

                    for (int i = 0; i < Math.min(waitingTokens.size(), nearTurnThreshold); i++) {
                        Token token = waitingTokens.get(i);
                        if (!notificationRepository.existsByUserIdAndTokenIdAndMessagePattern(
                                token.getUser().getId(), token.getId(), "%delays%")) {
                            createNotification(token.getUser(), token, message);
                        }
                    }
                });
    }

    @Transactional
    public void notifyTokenCompleted(Token token) {
        String message = "Your token " + token.getTokenNumber() + " has been completed. Thank you!";
        if (!notificationRepository.existsByUserIdAndTokenIdAndMessagePattern(
                token.getUser().getId(), token.getId(), "%completed%")) {
            createNotification(token.getUser(), token, message);
        }
    }

    @Transactional
    public void createNotification(User user, Token token, String message) {
        Notification notification = Notification.builder()
                .user(user)
                .token(token)
                .message(message)
                .isRead(false)
                .build();
        notificationRepository.save(notification);
    }

    public List<NotificationResponse> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        if (!notification.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Notification not found");
        }

        notification.setIsRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public int markAllAsRead(Long userId) {
        List<Notification> unread = notificationRepository.findByUserIdAndIsReadFalse(userId);
        for (Notification notification : unread) {
            notification.setIsRead(true);
        }
        notificationRepository.saveAll(unread);
        return unread.size();
    }

    private NotificationResponse toResponse(Notification notification) {
        return NotificationResponse.builder()
                .id(notification.getId())
                .message(notification.getMessage())
                .isRead(notification.getIsRead())
                .createdAt(notification.getCreatedAt())
                .tokenNumber(notification.getToken() != null ? notification.getToken().getTokenNumber() : null)
                .build();
    }
}
