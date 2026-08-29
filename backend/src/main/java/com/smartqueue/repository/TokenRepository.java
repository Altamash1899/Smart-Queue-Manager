package com.smartqueue.repository;

import com.smartqueue.model.Token;
import com.smartqueue.model.TokenStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface TokenRepository extends JpaRepository<Token, Long> {

    @Query("SELECT t FROM Token t JOIN FETCH t.service JOIN FETCH t.user WHERE t.user.id = :userId AND t.status IN :statuses")
    Optional<Token> findActiveTokenByUserId(@Param("userId") Long userId, @Param("statuses") List<TokenStatus> statuses);

    @Query("SELECT t FROM Token t JOIN FETCH t.service JOIN FETCH t.user WHERE t.user.id = :userId ORDER BY t.createdAt DESC")
    List<Token> findByUserIdOrderByCreatedAtDesc(@Param("userId") Long userId);

    @Query("SELECT t FROM Token t JOIN FETCH t.user JOIN FETCH t.service WHERE t.service.id = :serviceId AND t.status = :status ORDER BY t.createdAt ASC")
    List<Token> findByServiceIdAndStatusOrderByCreatedAtAsc(@Param("serviceId") Long serviceId, @Param("status") TokenStatus status);

    Optional<Token> findFirstByServiceIdAndStatusOrderByCreatedAtAsc(Long serviceId, TokenStatus status);

    Optional<Token> findFirstByServiceIdAndStatusOrderByCreatedAtDesc(Long serviceId, TokenStatus status);

    @Query("SELECT COUNT(t) FROM Token t WHERE t.service.id = :serviceId AND t.status = :status "
            + "AND t.id < :tokenId AND cast(t.createdAt as date) = current_date")
    long countWaitingAhead(@Param("serviceId") Long serviceId, @Param("status") TokenStatus status, @Param("tokenId") Long tokenId);

    @Query("SELECT t FROM Token t JOIN FETCH t.user JOIN FETCH t.service WHERE t.service.id = :serviceId "
            + "AND cast(t.createdAt as date) = current_date ORDER BY t.createdAt ASC")
    List<Token> findTodayTokensByServiceId(@Param("serviceId") Long serviceId);

    @Query("SELECT t FROM Token t JOIN FETCH t.user JOIN FETCH t.service WHERE cast(t.createdAt as date) = current_date ORDER BY t.createdAt DESC")
    List<Token> findAllTodayTokens();

    @Query("SELECT COUNT(t) FROM Token t WHERE t.service.id = :serviceId AND cast(t.createdAt as date) = current_date")
    long countTodayByServiceId(@Param("serviceId") Long serviceId);

    @Query("SELECT COUNT(t) FROM Token t WHERE t.service.id = :serviceId AND t.status = :status "
            + "AND cast(t.createdAt as date) = current_date")
    long countTodayByServiceIdAndStatus(@Param("serviceId") Long serviceId, @Param("status") TokenStatus status);

    @Query("SELECT COUNT(t) FROM Token t WHERE cast(t.createdAt as date) = current_date")
    long countAllToday();

    @Query("SELECT COUNT(t) FROM Token t WHERE t.status = :status AND cast(t.createdAt as date) = current_date")
    long countAllTodayByStatus(@Param("status") TokenStatus status);
}
