package com.smartqueue.config;

import com.smartqueue.model.Role;
import com.smartqueue.model.Service;
import com.smartqueue.model.User;
import com.smartqueue.repository.ServiceRepository;
import com.smartqueue.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ServiceRepository serviceRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, ServiceRepository serviceRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.serviceRepository = serviceRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmail("admin@queue.com")) {
            User admin = User.builder()
                    .name("System Admin")
                    .email("admin@queue.com")
                    .password(passwordEncoder.encode("admin123"))
                    .phone("9999999999")
                    .role(Role.ADMIN)
                    .build();
            userRepository.save(admin);
        }

        if (serviceRepository.count() == 0) {
            serviceRepository.save(Service.builder()
                    .serviceName("General Enquiry")
                    .description("General information and enquiries")
                    .tokenPrefix("A")
                    .active(true)
                    .avgServiceMinutes(5)
                    .build());
            serviceRepository.save(Service.builder()
                    .serviceName("Cash Counter")
                    .description("Cash deposits and withdrawals")
                    .tokenPrefix("B")
                    .active(true)
                    .avgServiceMinutes(5)
                    .build());
            serviceRepository.save(Service.builder()
                    .serviceName("Customer Service")
                    .description("Customer support and assistance")
                    .tokenPrefix("C")
                    .active(true)
                    .avgServiceMinutes(5)
                    .build());
            serviceRepository.save(Service.builder()
                    .serviceName("Document Service")
                    .description("Document submission and verification")
                    .tokenPrefix("D")
                    .active(true)
                    .avgServiceMinutes(5)
                    .build());
        }
    }
}
