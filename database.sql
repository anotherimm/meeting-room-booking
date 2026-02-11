
CREATE DATABASE meeting_room_booking;
USE meeting_room_booking;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    capacity INT NOT NULL DEFAULT 10,
    location VARCHAR(200) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_id INT NOT NULL,
    user_id INT NOT NULL,
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    purpose VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);


INSERT INTO users (name, email, password, role) VALUES 
('Administrator', 'admin@company.com', '$2b$10$fSdPhpqVPXburL5uZgPWKeznhZ5xg.EN8jl8FV3EbliotbOn5LLPm', 'admin');

INSERT INTO rooms (name, capacity, location, description) VALUES 
('Ruang Rapat A', 10, 'Lantai 1, Gedung Utama', 'Ruang rapat utama dengan proyektor dan whiteboard'),
('Ruang Rapat B', 6, 'Lantai 2, Gedung Utama', 'Ruang rapat kecil untuk meeting internal'),
('Ruang Konferensi', 20, 'Lantai 3, Gedung Utama', 'Ruang konferensi besar dengan video conference'),
('Ruang Meeting VIP', 8, 'Lantai 1, Gedung Eksekutif', 'Ruang meeting eksekutif dengan fasilitas premium');
