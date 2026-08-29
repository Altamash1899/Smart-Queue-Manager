package com.smartqueue.service;

import com.smartqueue.dto.*;
import com.smartqueue.exception.BadRequestException;
import com.smartqueue.exception.ConflictException;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.model.Service;
import com.smartqueue.model.*;
import com.smartqueue.repository.TokenRepository;
import com.smartqueue.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class TokenService {

    private final TokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final ServiceManagementService serviceManagementService;
    private final NotificationService notificationService;

    public TokenService(TokenRepository tokenRepository, UserRepository userRepository,
                        ServiceManagementService serviceManagementService, NotificationService notificationService) {
        this.tokenRepository = tokenRepository;
        this.userRepository = userRepository;
        this.serviceManagementService = serviceManagementService;
        this.notificationService = notificationService;
    }

    @Value("${app.queue.avg-service-minutes:5}")
    private int defaultAvgServiceMinutes;

    @Transactional
    public TokenResponse createToken(Long userId, CreateTokenRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<TokenStatus> activeStatuses = Arrays.asList(TokenStatus.WAITING, TokenStatus.SERVING);
        tokenRepository.findActiveTokenByUserId(userId, activeStatuses)
                .ifPresent(t -> {
                    throw new ConflictException("You already have an active token: " + t.getTokenNumber());
                });

        Service service = serviceManagementService.findService(request.getServiceId());
        if (!Boolean.TRUE.equals(service.getActive())) {
            throw new BadRequestException("Selected service is not available");
        }

        String tokenNumber = generateTokenNumber(service);
        Token token = Token.builder()
                .tokenNumber(tokenNumber)
                .user(user)
                .service(service)
                .status(TokenStatus.WAITING)
                .build();

        token = tokenRepository.save(token);

        notificationService.createNotification(
                user,
                token,
                "Your token " + token.getTokenNumber()
                        + " has been created. We'll notify you when your turn approaches.");

        return toTokenResponse(token, true);
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public TokenResponse getMyActiveToken(Long userId) {
        List<TokenStatus> activeStatuses = Arrays.asList(TokenStatus.WAITING, TokenStatus.SERVING);
        Token token = tokenRepository.findActiveTokenByUserId(userId, activeStatuses)
                .orElse(null);

        if (token == null) {
            return null;
        }
        return toTokenResponse(token, true);
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public List<TokenResponse> getTokenHistory(Long userId) {
        return tokenRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(t -> toTokenResponse(t, false))
                .collect(Collectors.toList());
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public TokenResponse getTokenById(Long tokenId, Long userId, boolean isAdmin) {
        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResourceNotFoundException("Token not found"));

        if (!isAdmin && !token.getUser().getId().equals(userId)) {
            throw new BadRequestException("You are not authorized to view this token");
        }

        return toTokenResponse(token, true);
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public QueueStatusResponse getQueueStatus(Long serviceId) {
        Service service = serviceManagementService.findService(serviceId);

        String currentlyServing = tokenRepository
                .findFirstByServiceIdAndStatusOrderByCreatedAtDesc(serviceId, TokenStatus.SERVING)
                .map(Token::getTokenNumber)
                .orElse("None");

        List<String> nextTokens = tokenRepository
                .findByServiceIdAndStatusOrderByCreatedAtAsc(serviceId, TokenStatus.WAITING)
                .stream()
                .limit(5)
                .map(Token::getTokenNumber)
                .collect(Collectors.toList());

        long waitingCount = tokenRepository.countTodayByServiceIdAndStatus(serviceId, TokenStatus.WAITING);
        long completedCount = tokenRepository.countTodayByServiceIdAndStatus(serviceId, TokenStatus.COMPLETED);

        int avgMinutes = service.getAvgServiceMinutes() != null ? service.getAvgServiceMinutes() : defaultAvgServiceMinutes;
        int estimatedWait = (int) (waitingCount * avgMinutes);

        String queueStatus = waitingCount > 10 ? "Busy" : waitingCount > 5 ? "Moderate" : "Normal";

        return QueueStatusResponse.builder()
                .serviceId(service.getId())
                .serviceName(service.getServiceName())
                .currentlyServing(currentlyServing)
                .nextTokens(nextTokens)
                .waitingCount(waitingCount)
                .completedCount(completedCount)
                .estimatedWaitMinutes(estimatedWait)
                .queueStatus(queueStatus)
                .build();
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public AdminQueueResponse getAdminQueue(Long serviceId) {
        serviceManagementService.findService(serviceId);

        Token serving = tokenRepository
                .findFirstByServiceIdAndStatusOrderByCreatedAtDesc(serviceId, TokenStatus.SERVING)
                .orElse(null);

        List<TokenResponse> waitingTokens = tokenRepository
                .findByServiceIdAndStatusOrderByCreatedAtAsc(serviceId, TokenStatus.WAITING)
                .stream()
                .map(t -> toTokenResponse(t, false))
                .collect(Collectors.toList());

        return AdminQueueResponse.builder()
                .currentlyServing(serving != null ? serving.getTokenNumber() : "None")
                .servingStatus(serving != null ? serving.getStatus() : null)
                .servingTokenId(serving != null ? serving.getId() : null)
                .waitingTokens(waitingTokens)
                .totalWaiting(waitingTokens.size())
                .build();
    }

    @Transactional
    public TokenResponse callNext(Long serviceId) {
        Service service = serviceManagementService.findService(serviceId);

        tokenRepository.findFirstByServiceIdAndStatusOrderByCreatedAtDesc(serviceId, TokenStatus.SERVING)
                .ifPresent(current -> {
                    current.setStatus(TokenStatus.COMPLETED);
                    current.setCompletedAt(LocalDateTime.now());
                    tokenRepository.save(current);
                    notificationService.notifyTokenCompleted(current);
                });

        Token next = tokenRepository.findFirstByServiceIdAndStatusOrderByCreatedAtAsc(serviceId, TokenStatus.WAITING)
                .orElseThrow(() -> new BadRequestException("No waiting tokens in queue"));

        next.setStatus(TokenStatus.SERVING);
        next.setCalledAt(LocalDateTime.now());
        next = tokenRepository.save(next);

        notificationService.notifyNearTurnTokens(serviceId, service);

        int avgMinutes = service.getAvgServiceMinutes() != null
                ? service.getAvgServiceMinutes()
                : defaultAvgServiceMinutes;
        notificationService.notifyQueueDelay(serviceId, service, avgMinutes);

        return toTokenResponse(next, true);
    }

    @Transactional
    public TokenResponse completeToken(Long tokenId) {
        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResourceNotFoundException("Token not found"));

        if (token.getStatus() != TokenStatus.SERVING) {
            throw new BadRequestException("Only a serving token can be completed");
        }

        token.setStatus(TokenStatus.COMPLETED);
        token.setCompletedAt(LocalDateTime.now());
        token = tokenRepository.save(token);

        notificationService.notifyTokenCompleted(token);

        return toTokenResponse(token, false);
    }

    @Transactional
    public TokenResponse cancelToken(Long tokenId) {
        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResourceNotFoundException("Token not found"));

        return doCancel(token);
    }

    @Transactional
    public TokenResponse cancelOwnToken(Long tokenId, Long userId) {
        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResourceNotFoundException("Token not found"));

        if (!token.getUser().getId().equals(userId)) {
            throw new BadRequestException("You are not authorized to cancel this token");
        }

        return doCancel(token);
    }

    // Cancellation is only allowed while a token is still waiting. Once it has
    // been called (SERVING), the only outcome is completion.
    private TokenResponse doCancel(Token token) {
        if (token.getStatus() != TokenStatus.WAITING) {
            throw new BadRequestException("Only waiting tokens can be cancelled");
        }

        token.setStatus(TokenStatus.CANCELLED);
        token.setCompletedAt(LocalDateTime.now());
        token = tokenRepository.save(token);

        notificationService.createNotification(
                token.getUser(),
                token,
                "Your token " + token.getTokenNumber() + " has been cancelled."
        );

        return toTokenResponse(token, false);
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public DailyReportResponse getTodayReport() {
        long total = tokenRepository.countAllToday();
        long completed = tokenRepository.countAllTodayByStatus(TokenStatus.COMPLETED);
        long waiting = tokenRepository.countAllTodayByStatus(TokenStatus.WAITING);
        long serving = tokenRepository.countAllTodayByStatus(TokenStatus.SERVING);
        long cancelled = tokenRepository.countAllTodayByStatus(TokenStatus.CANCELLED);

        List<TokenResponse> todayTokens = tokenRepository.findAllTodayTokens().stream()
                .map(t -> toTokenResponse(t, false))
                .collect(Collectors.toList());

        return DailyReportResponse.builder()
                .totalTokensToday(total)
                .customersServed(completed)
                .pendingTokens(waiting + serving)
                .cancelledTokens(cancelled)
                .completedTokens(completed)
                .todayTokens(todayTokens)
                .build();
    }

    private String generateTokenNumber(Service service) {
        String prefix = service.getTokenPrefix();
        int maxSeq = 0;

        // Parse the numeric suffix of every token issued today for this service and
        // take the maximum. This is safer than MAX(tokenNumber) in SQL, which compares
        // strings lexicographically and breaks once a token reaches 4 digits (A999 vs A1000).
        for (Token existing : tokenRepository.findTodayTokensByServiceId(service.getId())) {
            String tokenNumber = existing.getTokenNumber();
            if (tokenNumber != null && tokenNumber.startsWith(prefix)) {
                try {
                    int seq = Integer.parseInt(tokenNumber.substring(prefix.length()));
                    maxSeq = Math.max(maxSeq, seq);
                } catch (NumberFormatException ignored) {
                    // ignore tokens that do not follow the <prefix><number> pattern
                }
            }
        }

        return String.format("%s%03d", prefix, maxSeq + 1);
    }

    private TokenResponse toTokenResponse(Token token, boolean includeQueueInfo) {
        TokenResponse.Builder builder = TokenResponse.builder()
                .id(token.getId())
                .tokenNumber(token.getTokenNumber())
                .serviceId(token.getService().getId())
                .serviceName(token.getService().getServiceName())
                .status(token.getStatus())
                .createdAt(token.getCreatedAt())
                .calledAt(token.getCalledAt())
                .completedAt(token.getCompletedAt());

        if (includeQueueInfo) {
            int peopleAhead = calculatePeopleAhead(token);
            int avgMinutes = token.getService().getAvgServiceMinutes() != null
                    ? token.getService().getAvgServiceMinutes()
                    : defaultAvgServiceMinutes;

            String currentlyServing = tokenRepository
                    .findFirstByServiceIdAndStatusOrderByCreatedAtDesc(token.getService().getId(), TokenStatus.SERVING)
                    .map(Token::getTokenNumber)
                    .orElse("None");

            builder.peopleAhead(peopleAhead)
                    .estimatedWaitMinutes(peopleAhead * avgMinutes)
                    .currentlyServing(currentlyServing);
        }

        return builder.build();
    }

    private int calculatePeopleAhead(Token token) {
        if (token.getStatus() == TokenStatus.SERVING) {
            return 0;
        }
        if (token.getStatus() != TokenStatus.WAITING) {
            return 0;
        }
        return (int) tokenRepository.countWaitingAhead(
                token.getService().getId(),
                TokenStatus.WAITING,
                token.getId()
        );
    }

}
