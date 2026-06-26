-- ============================================================
-- Travel Agency Database Schema
-- Import this file via phpMyAdmin or run: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS travel_agency CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE travel_agency;

-- -------------------------------------------------------
-- 1. USERS
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  user_id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name   VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  phone       VARCHAR(20),
  role        ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- 2. DESTINATIONS
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS destinations (
  destination_id  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(100) NOT NULL,
  country         VARCHAR(100) NOT NULL,
  city            VARCHAR(100) NOT NULL,
  description     TEXT,
  image_url       VARCHAR(500),
  price_per_person DECIMAL(10,2) NOT NULL DEFAULT 0.00
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- 3. TRIPS
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS trips (
  trip_id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  destination_id  INT UNSIGNED NOT NULL,
  title           VARCHAR(200) NOT NULL,
  start_date      DATE NOT NULL,
  end_date        DATE NOT NULL,
  available_seats INT UNSIGNED NOT NULL DEFAULT 0,
  total_seats     INT UNSIGNED NOT NULL DEFAULT 0,
  status          ENUM('active','cancelled','completed') NOT NULL DEFAULT 'active',
  CONSTRAINT fk_trip_dest FOREIGN KEY (destination_id) REFERENCES destinations(destination_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- 4. BOOKINGS
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookings (
  booking_id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id       INT UNSIGNED NOT NULL,
  trip_id       INT UNSIGNED NOT NULL,
  num_travelers INT UNSIGNED NOT NULL DEFAULT 1,
  total_price   DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  booking_date  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status        ENUM('pending','confirmed','cancelled') NOT NULL DEFAULT 'pending',
  CONSTRAINT fk_booking_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_booking_trip FOREIGN KEY (trip_id) REFERENCES trips(trip_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- 5. PAYMENTS
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
  payment_id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_id      INT UNSIGNED NOT NULL UNIQUE,
  amount          DECIMAL(10,2) NOT NULL,
  payment_method  ENUM('credit_card','debit_card','paypal','cash') NOT NULL DEFAULT 'credit_card',
  payment_status  ENUM('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
  payment_date    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payment_booking FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- 6. REVIEWS
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS reviews (
  review_id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id         INT UNSIGNED NOT NULL,
  destination_id  INT UNSIGNED NOT NULL,
  rating          TINYINT UNSIGNED NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment         TEXT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_review_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_review_dest FOREIGN KEY (destination_id) REFERENCES destinations(destination_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- 7. HOTELS
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS hotels (
  hotel_id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  destination_id  INT UNSIGNED NOT NULL,
  name            VARCHAR(150) NOT NULL,
  address         VARCHAR(300),
  rating          DECIMAL(2,1) NOT NULL DEFAULT 3.0 CHECK (rating BETWEEN 1.0 AND 5.0),
  price_per_night DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  CONSTRAINT fk_hotel_dest FOREIGN KEY (destination_id) REFERENCES destinations(destination_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- 8. GUIDES
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS guides (
  guide_id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name         VARCHAR(100) NOT NULL,
  languages         VARCHAR(200) NOT NULL,
  experience_years  INT UNSIGNED NOT NULL DEFAULT 0,
  destination_id    INT UNSIGNED NOT NULL,
  contact_email     VARCHAR(150) NOT NULL,
  CONSTRAINT fk_guide_dest FOREIGN KEY (destination_id) REFERENCES destinations(destination_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- SEED DATA
-- ============================================================

-- Admin user  (password: Admin@1234)
-- Customer    (password: Customer@1)
-- All demo users share password: Admin@1234
INSERT INTO users (full_name, email, password, phone, role) VALUES
('Admin User',     'admin@travel.com',    '$2b$10$DC9kIoF2Wd8yEGxqpYs63eHTPI4H8Ne8y3fMHHZjEhe8qveytH7YO', '+1-800-000-0001', 'admin'),
('Alice Johnson',  'alice@example.com',   '$2b$10$DC9kIoF2Wd8yEGxqpYs63eHTPI4H8Ne8y3fMHHZjEhe8qveytH7YO', '+1-555-100-1001', 'customer'),
('Bob Martinez',   'bob@example.com',     '$2b$10$DC9kIoF2Wd8yEGxqpYs63eHTPI4H8Ne8y3fMHHZjEhe8qveytH7YO', '+1-555-100-1002', 'customer'),
('Carol White',    'carol@example.com',   '$2b$10$DC9kIoF2Wd8yEGxqpYs63eHTPI4H8Ne8y3fMHHZjEhe8qveytH7YO', '+1-555-100-1003', 'customer');

INSERT INTO destinations (name, country, city, description, image_url, price_per_person) VALUES
('Eiffel Tower Experience', 'France',  'Paris',    'Explore the heart of Paris — the City of Light. Visit the iconic Eiffel Tower, stroll along the Seine, and indulge in world-class cuisine.', 'https://images.unsplash.com/photo-1543349689-9a4d426bee8e?w=800', 1200.00),
('Santorini Getaway',       'Greece',  'Santorini','Discover the stunning white-washed villages, crystal-clear Aegean waters, and breathtaking sunsets of Santorini.',                             'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800', 1800.00),
('Tokyo Adventure',         'Japan',   'Tokyo',    'Immerse yourself in the vibrant blend of ultra-modern technology and ancient tradition in the world''s most exciting city.',                   'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800', 2200.00),
('Bali Paradise',           'Indonesia','Bali',    'Experience the Island of the Gods — lush rice terraces, ancient temples, stunning beaches, and a rich spiritual culture.',                    'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',  950.00),
('New York City Break',     'USA',     'New York', 'Experience the energy of the city that never sleeps — Times Square, Central Park, world-class museums, and incredible food.',                  'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800', 1600.00),
('Safari Kenya',            'Kenya',   'Nairobi',  'Witness the Great Migration, explore the Maasai Mara, and encounter Africa''s Big Five in their natural habitat.',                            'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=800', 3200.00),
('Machu Picchu Trek',       'Peru',    'Cusco',    'Hike the legendary Inca Trail to the Lost City of the Incas — one of the world''s greatest archaeological wonders.',                         'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800', 2800.00),
('Maldives Luxury',         'Maldives','Malé',     'Relax in overwater bungalows surrounded by turquoise lagoons, vibrant coral reefs, and pristine white-sand beaches.',                        'https://images.unsplash.com/photo-1544550581-5f7ceaf7f992?w=800', 4500.00);

INSERT INTO trips (destination_id, title, start_date, end_date, available_seats, total_seats, status) VALUES
(1, 'Paris Spring Romance',          '2026-06-01', '2026-06-08', 20, 20, 'active'),
(1, 'Paris Summer Highlights',       '2026-07-15', '2026-07-22', 15, 15, 'active'),
(2, 'Santorini Sunset Package',      '2026-06-10', '2026-06-17', 12, 12, 'active'),
(2, 'Greek Island Hopping',          '2026-08-05', '2026-08-15', 18, 18, 'active'),
(3, 'Tokyo Tech & Culture Tour',     '2026-07-01', '2026-07-10', 10, 10, 'active'),
(4, 'Bali Wellness Retreat',         '2026-06-20', '2026-06-30', 16, 16, 'active'),
(5, 'NYC Explorer Package',          '2026-07-04', '2026-07-11', 25, 25, 'active'),
(6, 'Kenya Safari Adventure',        '2026-08-01', '2026-08-10',  8,  8, 'active'),
(7, 'Inca Trail Classic',            '2026-09-01', '2026-09-10', 14, 14, 'active'),
(8, 'Maldives Honeymoon Special',    '2026-06-15', '2026-06-22',  6,  6, 'active');

INSERT INTO hotels (destination_id, name, address, rating, price_per_night) VALUES
(1, 'Hotel Le Meurice',       '228 Rue de Rivoli, Paris',        4.8, 850.00),
(1, 'Ibis Paris Tour Eiffel', '2 Rue Cambronne, Paris',          3.5, 150.00),
(2, 'Katikies Hotel',         'Oia, Santorini 847 02',           4.9, 700.00),
(2, 'Mystique Hotel',         'Oia, Santorini 847 02',           4.7, 550.00),
(3, 'Park Hyatt Tokyo',       '3-7-1 Nishi Shinjuku, Tokyo',     4.8, 600.00),
(4, 'COMO Uma Ubud',          'Jalan Raya Sanggingan, Bali',     4.7, 400.00),
(5, 'The Plaza Hotel',        '768 5th Ave, New York, NY',       4.9, 900.00),
(6, 'Giraffe Manor',          'Koitobos Rd, Nairobi',            4.9, 1200.00),
(7, 'Inkaterra Machu Picchu', 'Aguas Calientes, Cusco',          4.8, 450.00),
(8, 'Soneva Jani',            'Noonu Atoll, Maldives',           5.0, 2500.00);

INSERT INTO guides (full_name, languages, experience_years, destination_id, contact_email) VALUES
('Pierre Dubois',    'French, English',           10, 1, 'pierre@travelguides.com'),
('Elena Papadopoulos','Greek, English, German',    8, 2, 'elena@travelguides.com'),
('Kenji Tanaka',     'Japanese, English',          12, 3, 'kenji@travelguides.com'),
('Wayan Sudirman',   'Balinese, Indonesian, English', 9, 4, 'wayan@travelguides.com'),
('Sarah Thompson',   'English, Spanish',            7, 5, 'sarah@travelguides.com'),
('Amara Osei',       'Swahili, English, French',   15, 6, 'amara@travelguides.com'),
('Carlos Quispe',    'Spanish, English, Quechua',  11, 7, 'carlos@travelguides.com'),
('Fatima Hassan',    'Dhivehi, English',             6, 8, 'fatima@travelguides.com');

INSERT INTO reviews (user_id, destination_id, rating, comment) VALUES
(2, 1, 5, 'Paris was absolutely magical! The Eiffel Tower at night took my breath away.'),
(3, 1, 4, 'Great trip overall. The food and culture were amazing, just a bit crowded.'),
(2, 2, 5, 'Santorini is paradise on earth. The sunsets are unreal!'),
(4, 3, 5, 'Tokyo blew my mind. So much to see and do. Already planning my return!'),
(3, 4, 5, 'Bali was the most spiritual and relaxing trip of my life.'),
(4, 5, 4, 'NYC is always exciting. Loved Central Park and the food scene.'),
(2, 8, 5, 'The Maldives overwater bungalows were worth every penny.');

INSERT INTO bookings (user_id, trip_id, num_travelers, total_price, status) VALUES
(2, 1, 2, 2400.00, 'confirmed'),
(3, 3, 1,  900.00, 'confirmed'),
(4, 5, 3, 6600.00, 'pending'),
(2, 6, 2, 1900.00, 'confirmed'),
(3, 8, 1, 3200.00, 'cancelled');

INSERT INTO payments (booking_id, amount, payment_method, payment_status) VALUES
(1, 2400.00, 'credit_card', 'completed'),
(2,  900.00, 'paypal',      'completed'),
(3, 6600.00, 'credit_card', 'pending'),
(4, 1900.00, 'debit_card',  'completed'),
(5, 3200.00, 'credit_card', 'refunded');

-- Update available_seats to reflect existing bookings
UPDATE trips SET available_seats = available_seats - 2 WHERE trip_id = 1;
UPDATE trips SET available_seats = available_seats - 1 WHERE trip_id = 3;
UPDATE trips SET available_seats = available_seats - 3 WHERE trip_id = 5;
UPDATE trips SET available_seats = available_seats - 2 WHERE trip_id = 6;
