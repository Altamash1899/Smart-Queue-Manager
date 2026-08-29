package com.smartqueue.service;

import com.smartqueue.dto.ServiceRequest;
import com.smartqueue.dto.ServiceResponse;
import com.smartqueue.exception.ConflictException;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.model.Service;
import com.smartqueue.repository.ServiceRepository;
import com.smartqueue.repository.TokenRepository;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class ServiceManagementService {

    private final ServiceRepository serviceRepository;
    private final TokenRepository tokenRepository;

    public ServiceManagementService(ServiceRepository serviceRepository, TokenRepository tokenRepository) {
        this.serviceRepository = serviceRepository;
        this.tokenRepository = tokenRepository;
    }

    public List<ServiceResponse> getActiveServices() {
        return serviceRepository.findByActiveTrueOrderByServiceNameAsc().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<ServiceResponse> getAllServices() {
        return serviceRepository.findAllByOrderByServiceNameAsc().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public ServiceResponse getServiceById(Long id) {
        Service service = findService(id);
        return toResponse(service);
    }

    public ServiceResponse createService(ServiceRequest request) {
        String tokenPrefix = request.getTokenPrefix().trim().toUpperCase();
        if (serviceRepository.existsByTokenPrefixIgnoreCase(tokenPrefix)) {
            throw new ConflictException("Token prefix '" + tokenPrefix + "' is already used by another service");
        }

        Service service = Service.builder()
                .serviceName(request.getServiceName())
                .description(request.getDescription())
                .tokenPrefix(tokenPrefix)
                .active(request.getActive() != null ? request.getActive() : true)
                .avgServiceMinutes(request.getAvgServiceMinutes() != null ? request.getAvgServiceMinutes() : 5)
                .build();

        return toResponse(serviceRepository.save(service));
    }

    public ServiceResponse updateService(Long id, ServiceRequest request) {
        Service service = findService(id);
        String tokenPrefix = request.getTokenPrefix().trim().toUpperCase();
        serviceRepository.findByTokenPrefixIgnoreCase(tokenPrefix).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new ConflictException("Token prefix '" + tokenPrefix + "' is already used by another service");
            }
        });
        service.setServiceName(request.getServiceName());
        service.setDescription(request.getDescription());
        service.setTokenPrefix(tokenPrefix);
        if (request.getActive() != null) {
            service.setActive(request.getActive());
        }
        if (request.getAvgServiceMinutes() != null) {
            service.setAvgServiceMinutes(request.getAvgServiceMinutes());
        }
        return toResponse(serviceRepository.save(service));
    }

    public void deleteService(Long id) {
        Service service = findService(id);
        long tokenCount = tokenRepository.countTodayByServiceId(id);
        if (tokenCount > 0) {
            service.setActive(false);
            serviceRepository.save(service);
        } else {
            serviceRepository.delete(service);
        }
    }

    public Service findService(Long id) {
        return serviceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service not found"));
    }

    private ServiceResponse toResponse(Service service) {
        return ServiceResponse.builder()
                .id(service.getId())
                .serviceName(service.getServiceName())
                .description(service.getDescription())
                .tokenPrefix(service.getTokenPrefix())
                .active(service.getActive())
                .avgServiceMinutes(service.getAvgServiceMinutes())
                .build();
    }
}
