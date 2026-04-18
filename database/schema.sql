
-- HOTEL RESERVATION SYSTEM - COMPLETE DATABASE SCHEMA


-- Create database
CREATE DATABASE IF NOT EXISTS hotel_reservation;
USE hotel_reservation;


-- 1. USERS TABLE

CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'manager', 'admin') DEFAULT 'user',
    verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,c
    login_attempts INT DEFAULT 0,
    locked_until DATETIME DEFAULT NULL,
    password_history TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);


-- 2. OTP TABLE (supports registration, login, password_reset)
CREATE TABLE IF NOT EXISTS otps (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    otp VARCHAR(6) NOT NULL,
    type ENUM('registration', 'login', 'password_reset') NOT NULL,
    expires_at DATETIME NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_type (user_id, type, used)
);


-- 3. ROOMS TABLE (NPR currency - 24 rooms)

CREATE TABLE IF NOT EXISTS rooms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_number VARCHAR(10) UNIQUE NOT NULL,
    room_type ENUM('standard', 'deluxe', 'suite') NOT NULL,
    price_per_night DECIMAL(10, 2) NOT NULL,
    capacity INT NOT NULL,
    description TEXT,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- 4. BOOKINGS TABLE

CREATE TABLE IF NOT EXISTS bookings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    room_id INT NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
    payment_status ENUM('pending', 'paid', 'refunded') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (room_id) REFERENCES rooms(id),
    INDEX idx_user_room (user_id, room_id),
    INDEX idx_dates (check_in, check_out)
);


-- 5. ACTIVITY LOGS TABLE

CREATE TABLE IF NOT EXISTS activity_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(255) NOT NULL,
    details TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_user_action (user_id, action)
);


-- 6. INSERT ROOMS 

-- Standard Rooms (10 rooms) - NPR 2000 per night
INSERT INTO rooms (room_number, room_type, price_per_night, capacity, description) VALUES
('101', 'standard', 2000, 2, 'Cozy standard room with city view'),
('102', 'standard', 2000, 2, 'Comfortable standard room with garden view'),
('103', 'standard', 2000, 2, 'Standard room with mountain view'),
('104', 'standard', 2000, 2, 'Standard room with pool view'),
('105', 'standard', 2000, 2, 'Standard room with balcony'),
('106', 'standard', 2000, 2, 'Standard room with work desk'),
('107', 'standard', 2000, 2, 'Standard room with extra space'),
('108', 'standard', 2000, 2, 'Standard room with city lights view'),
('109', 'standard', 2000, 2, 'Standard room with garden access'),
('110', 'standard', 2000, 2, 'Standard room with modern decor');

-- Deluxe Rooms (8 rooms) - NPR 4500 per night
INSERT INTO rooms (room_number, room_type, price_per_night, capacity, description) VALUES
('201', 'deluxe', 4500, 3, 'Spacious deluxe room with king bed'),
('202', 'deluxe', 4500, 3, 'Luxurious deluxe room with bathtub'),
('203', 'deluxe', 4500, 3, 'Deluxe room with ocean view'),
('204', 'deluxe', 4500, 3, 'Deluxe room with sitting area'),
('205', 'deluxe', 4500, 3, 'Deluxe room with premium amenities'),
('206', 'deluxe', 4500, 3, 'Deluxe room with smart TV'),
('207', 'deluxe', 4500, 3, 'Deluxe room with mini bar'),
('208', 'deluxe', 4500, 3, 'Deluxe room with spa bath');

-- Suites (6 rooms) - NPR 6500 per night
INSERT INTO rooms (room_number, room_type, price_per_night, capacity, description) VALUES
('301', 'suite', 6500, 4, 'Elegant suite with separate living area'),
('302', 'suite', 6500, 4, 'Premium suite with panoramic view'),
('303', 'suite', 6500, 4, 'Executive suite with kitchen'),
('304', 'suite', 6500, 4, 'Presidential suite with private terrace'),
('305', 'suite', 6500, 4, 'Family suite with two bedrooms'),
('306', 'suite', 6500, 4, 'Honeymoon suite with jacuzzi');

-- =====================================================
-- 7. INSERT ADMIN USER
-- =====================================================
-- IMPORTANT: The system only accepts emails from these domains:
--            gmail.com, yahoo.com, outlook.com, hotmail.com, ismt.edu.np
--
-- Admin credentials:
-- Email: admin@gmail.com
-- Password: Admin@123
-- Hash: $2b$10$Vc4kj664Bvqm9ROVJs6.lOpoyBuz4v..fYoCVrYDvvDfRiP2CwLOq
--
-- To use a different admin email, replace 'admin@gmail.com' with your email
-- but make sure it uses one of the allowed domains listed above.
-- =====================================================

INSERT INTO users (username, email, password, role, verified, is_active) 
VALUES ('admin', 'admin@gmail.com', '$2b$10$Vc4kj664Bvqm9ROVJs6.lOpoyBuz4v..fYoCVrYDvvDfRiP2CwLOq', 'admin', TRUE, TRUE);

-- =====================================================
-- ALTERNATIVE: If you want to use your personal email as admin
-- Uncomment and modify the line below (replace with your email)
-- =====================================================
-- INSERT INTO users (username, email, password, role, verified, is_active) 
-- VALUES ('admin', 'yourname@gmail.com', '$2b$10$Vc4kj664Bvqm9ROVJs6.lOpoyBuz4v..fYoCVrYDvvDfRiP2CwLOq', 'admin', TRUE, TRUE);


-- 8. VERIFICATION QUERIES (Run after setup)


-- Check all tables
-- SHOW TABLES;

-- Check rooms
-- SELECT room_number, room_type, price_per_night, capacity FROM rooms ORDER BY room_number;

-- Check admin user
-- SELECT id, username, email, role, verified FROM users;

-- Check total rooms count
-- SELECT COUNT(*) as total_rooms FROM rooms;

-- Check rooms by type
-- SELECT room_type, COUNT(*) as count FROM rooms GROUP BY room_type;

-- Check if admin email domain is allowed (should be gmail.com, yahoo.com, outlook.com, hotmail.com, or ismt.edu.np)
-- SELECT email, SUBSTRING_INDEX(email, '@', -1) as domain FROM users WHERE role = 'admin';