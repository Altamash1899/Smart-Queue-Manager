-- Smart Queue Manager Database Schema
-- Run: CREATE DATABASE smart_queue_manager; USE smart_queue_manager;

CREATE DATABASE IF NOT EXISTS smart_queue_manager;
USE smart_queue_manager;

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    role ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE services (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    service_name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    token_prefix VARCHAR(5) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    avg_service_minutes INT NOT NULL DEFAULT 5,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    token_number VARCHAR(20) NOT NULL,
    user_id BIGINT NOT NULL,
    service_id BIGINT NOT NULL,
    status ENUM('WAITING', 'SERVING', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'WAITING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    called_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
    INDEX idx_tokens_service_status (service_id, status),
    INDEX idx_tokens_user_status (user_id, status),
    INDEX idx_tokens_created_at (created_at)
);

CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token_id BIGINT NULL,
    message VARCHAR(500) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (token_id) REFERENCES tokens(id) ON DELETE SET NULL
);

-- ─── Booking System ───
-- One-hour advance slot bookings, separate from walk-in queue tokens.

CREATE TABLE bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    service_id BIGINT NOT NULL,
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status ENUM('CONFIRMED', 'CANCELLED') NOT NULL DEFAULT 'CONFIRMED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
    INDEX idx_bookings_user_status_date (user_id, status, booking_date),
    INDEX idx_bookings_service_date (service_id, booking_date)
);

-- Slot occupancy: composite PK (service_id, booking_date, start_time) is the
-- concurrency guard that prevents double bookings at the database level.
CREATE TABLE slot_occupancy (
    service_id BIGINT NOT NULL,
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    booking_id BIGINT NULL,
    reserved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (service_id, booking_date, start_time),
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL
);

CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token_id BIGINT NULL,
    message VARCHAR(500) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (token_id) REFERENCES tokens(id) ON DELETE SET NULL
);

-- Seed services
INSERT INTO services (service_name, description, token_prefix, active, avg_service_minutes) VALUES
('General Enquiry', 'General information and enquiries', 'A', TRUE, 5),
('Cash Counter', 'Cash deposits and withdrawals', 'B', TRUE, 5),
('Customer Service', 'Customer support and assistance', 'C', TRUE, 5),
('Document Service', 'Document submission and verification', 'D', TRUE, 5);

-- Default admin: admin@queue.com / admin123
-- BCrypt hash below was verified to match 'admin123' (BCryptPasswordEncoder, strength 10)
INSERT INTO users (name, email, password, phone, role) VALUES
('System Admin', 'admin@queue.com', '$2a$10$Khn/U7hfuhGSlpM6eYeTfekXtSzGidTwpe1VuPE4fbtXE8t1B9d8O', '9999999999', 'ADMIN');
