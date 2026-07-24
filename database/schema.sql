CREATE DATABASE IF NOT EXISTS bookmystay;
USE bookmystay;

CREATE TABLE hotels (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  city VARCHAR(100) NOT NULL,
  address VARCHAR(255) NOT NULL,
  rating DECIMAL(2,1) NOT NULL DEFAULT 0.0,
  distance_km DECIMAL(4,1) NOT NULL DEFAULT 0.0,
  description TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE rooms (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  hotel_id INT UNSIGNED NOT NULL,
  name VARCHAR(100) NOT NULL,
  type VARCHAR(80) NOT NULL,
  beds VARCHAR(80) NOT NULL,
  max_guests TINYINT UNSIGNED NOT NULL,
  price_per_night DECIMAL(10,2) NOT NULL,
  amenities JSON NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rooms_hotel FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
  CONSTRAINT chk_room_guests CHECK (max_guests BETWEEN 1 AND 12),
  CONSTRAINT chk_room_price CHECK (price_per_night > 0)
) ENGINE=InnoDB;

CREATE TABLE bookings (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  room_id INT UNSIGNED NOT NULL,
  guest_name VARCHAR(120) NOT NULL,
  guest_email VARCHAR(255) NOT NULL,
  guest_phone VARCHAR(40) NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  guests TINYINT UNSIGNED NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  reference_code VARCHAR(30) NOT NULL UNIQUE,
  status ENUM('confirmed', 'cancelled') NOT NULL DEFAULT 'confirmed',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  cancelled_at TIMESTAMP NULL,
  CONSTRAINT fk_bookings_room FOREIGN KEY (room_id) REFERENCES rooms(id),
  CONSTRAINT chk_booking_dates CHECK (check_out > check_in),
  CONSTRAINT chk_booking_guests CHECK (guests BETWEEN 1 AND 12),
  INDEX idx_booking_availability (room_id, status, check_in, check_out)
) ENGINE=InnoDB;

INSERT INTO hotels (name, city, address, rating, distance_km, description) VALUES
('The Palm Residency', 'Goa', 'Candolim Beach Road, North Goa', 4.8, 0.2, 'A relaxed coastal retreat with warm service and sunset views.'),
('Aranya Hills Resort', 'Manali', 'Log Hut Area, Manali', 4.7, 1.8, 'A peaceful mountain escape surrounded by cedar forests.'),
('The Amber House', 'Jaipur', 'Civil Lines, Jaipur', 4.6, 2.4, 'Heritage-inspired stays with contemporary comfort and local character.'),
('Skyline Suites', 'Bengaluru', 'Indiranagar, Bengaluru', 4.5, 1.1, 'Thoughtful city stays designed for work trips and weekend breaks.');

INSERT INTO rooms (hotel_id, name, type, beds, max_guests, price_per_night, amenities, image_url) VALUES
(1, 'Ocean View King', 'Deluxe King', '1 king bed', 2, 6499.00, '["Ocean view", "Breakfast", "Wi-Fi", "Balcony"]', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=85'),
(1, 'Garden Family Suite', 'Family Suite', '2 queen beds', 4, 8999.00, '["Garden patio", "Breakfast", "Wi-Fi", "Mini bar"]', 'https://images.unsplash.com/photo-1601918774946-25832a4be0d6?auto=format&fit=crop&w=1200&q=85'),
(2, 'Cedar Valley Room', 'Premium Double', '1 queen bed', 2, 5299.00, '["Mountain view", "Fireplace", "Wi-Fi", "Breakfast"]', 'https://images.unsplash.com/photo-1544986581-efac024faf62?auto=format&fit=crop&w=1200&q=85'),
(2, 'Himalayan Loft', 'Loft Suite', '1 king bed + sofa bed', 3, 7499.00, '["Valley view", "Fireplace", "Bathtub", "Wi-Fi"]', 'https://images.unsplash.com/photo-1518022525094-218670c9b745?auto=format&fit=crop&w=1200&q=85'),
(3, 'Courtyard Heritage Room', 'Heritage Double', '1 king bed', 2, 4799.00, '["Courtyard view", "Breakfast", "Wi-Fi", "Air conditioning"]', 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=85'),
(3, 'Maharaja Family Room', 'Family Room', '2 queen beds', 4, 6799.00, '["Lounge area", "Breakfast", "Wi-Fi", "City view"]', 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=85'),
(4, 'City Studio', 'Executive Studio', '1 queen bed', 2, 4199.00, '["Work desk", "High-speed Wi-Fi", "Gym access", "Breakfast"]', 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=85'),
(4, 'Skyline Corner Suite', 'Corner Suite', '1 king bed', 2, 6999.00, '["City view", "Living room", "Wi-Fi", "Breakfast"]', 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=85');
