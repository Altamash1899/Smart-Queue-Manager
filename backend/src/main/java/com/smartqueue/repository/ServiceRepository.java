package com.smartqueue.repository;

import com.smartqueue.model.Service;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ServiceRepository extends JpaRepository<Service, Long> {
    List<Service> findByActiveTrueOrderByServiceNameAsc();
    List<Service> findAllByOrderByServiceNameAsc();
    boolean existsByTokenPrefixIgnoreCase(String tokenPrefix);
    Optional<Service> findByTokenPrefixIgnoreCase(String tokenPrefix);
}
