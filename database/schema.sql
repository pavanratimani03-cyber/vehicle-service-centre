-- ============================================================================
-- Vehicle Service Centre Job Card Management System
-- MySQL 8+ InnoDB Database Schema (Exactly 5 Main Persistent Entities)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS vehicle_service_centre
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE vehicle_service_centre;

-- Drop in reverse dependency order for clean re-initialization
DROP TABLE IF EXISTS job_cards;
DROP TABLE IF EXISTS service_bookings;
DROP TABLE IF EXISTS vehicles;
DROP TABLE IF EXISTS technicians;
DROP TABLE IF EXISTS customers;

-- 1. Customers (One customer can own multiple vehicles)
CREATE TABLE customers (
    customer_id     BIGINT          NOT NULL AUTO_INCREMENT,
    customer_code   VARCHAR(20)     NOT NULL,
    full_name       VARCHAR(120)    NOT NULL,
    phone           VARCHAR(20)     NOT NULL,
    email           VARCHAR(150)    NOT NULL,
    address         VARCHAR(255)    NOT NULL,
    CONSTRAINT pk_customers PRIMARY KEY (customer_id),
    CONSTRAINT uq_customers_code UNIQUE (customer_code),
    CONSTRAINT uq_customers_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Vehicles (Each vehicle belongs to one customer; unique registration number)
CREATE TABLE vehicles (
    vehicle_id          BIGINT          NOT NULL AUTO_INCREMENT,
    registration_number VARCHAR(20)     NOT NULL,
    make                VARCHAR(60)     NOT NULL,
    model               VARCHAR(60)     NOT NULL,
    year                INT             NOT NULL,
    fuel_type           VARCHAR(20)     NOT NULL,
    customer_id         BIGINT          NOT NULL,
    odometer_reading    INT             NOT NULL,
    CONSTRAINT pk_vehicles PRIMARY KEY (vehicle_id),
    CONSTRAINT uq_vehicles_registration UNIQUE (registration_number),
    CONSTRAINT fk_vehicles_customer FOREIGN KEY (customer_id)
        REFERENCES customers (customer_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT chk_vehicles_year CHECK (year >= 1950 AND year <= 2100),
    CONSTRAINT chk_vehicles_odometer CHECK (odometer_reading >= 0),
    CONSTRAINT chk_vehicles_fuel_type CHECK (fuel_type IN ('Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Service Bookings (A vehicle can have multiple bookings)
CREATE TABLE service_bookings (
    booking_id      BIGINT          NOT NULL AUTO_INCREMENT,
    booking_number  VARCHAR(25)     NOT NULL,
    vehicle_id      BIGINT          NOT NULL,
    booking_date    DATETIME        NOT NULL,
    preferred_date  DATE            NOT NULL,
    complaint       TEXT            NOT NULL,
    booking_status  VARCHAR(20)     NOT NULL,
    CONSTRAINT pk_service_bookings PRIMARY KEY (booking_id),
    CONSTRAINT uq_service_bookings_number UNIQUE (booking_number),
    CONSTRAINT fk_bookings_vehicle FOREIGN KEY (vehicle_id)
        REFERENCES vehicles (vehicle_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT chk_bookings_status CHECK (
        booking_status IN ('Scheduled', 'Confirmed', 'In Service', 'Completed', 'Cancelled')
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Technicians (A technician can work on many job cards over time)
CREATE TABLE technicians (
    technician_id       BIGINT          NOT NULL AUTO_INCREMENT,
    technician_code     VARCHAR(20)     NOT NULL,
    full_name           VARCHAR(120)    NOT NULL,
    skill_area          VARCHAR(100)    NOT NULL,
    phone               VARCHAR(20)     NOT NULL,
    availability_status VARCHAR(20)     NOT NULL,
    CONSTRAINT pk_technicians PRIMARY KEY (technician_id),
    CONSTRAINT uq_technicians_code UNIQUE (technician_code),
    CONSTRAINT chk_technicians_availability CHECK (
        availability_status IN ('Available', 'Busy', 'On Leave', 'Inactive')
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Job Cards (1-to-0..1 from ServiceBooking; optionally assigned to a Technician)
CREATE TABLE job_cards (
    job_card_id      BIGINT          NOT NULL AUTO_INCREMENT,
    job_card_number  VARCHAR(25)     NOT NULL,
    booking_id       BIGINT          NOT NULL,
    technician_id    BIGINT          NULL,
    opened_date      DATETIME        NOT NULL,
    promised_date    DATE            NOT NULL,
    labour_estimate  DECIMAL(10, 2)  NOT NULL,
    job_status       VARCHAR(20)     NOT NULL,
    completion_notes TEXT            NULL,
    CONSTRAINT pk_job_cards PRIMARY KEY (job_card_id),
    CONSTRAINT uq_job_cards_number UNIQUE (job_card_number),
    CONSTRAINT uq_job_cards_booking UNIQUE (booking_id),
    CONSTRAINT fk_job_cards_booking FOREIGN KEY (booking_id)
        REFERENCES service_bookings (booking_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT fk_job_cards_technician FOREIGN KEY (technician_id)
        REFERENCES technicians (technician_id)
        ON UPDATE CASCADE
        ON DELETE SET NULL,
    CONSTRAINT chk_job_cards_estimate CHECK (labour_estimate >= 0),
    CONSTRAINT chk_job_cards_status CHECK (
        job_status IN ('Open', 'In Progress', 'On Hold', 'Completed', 'Delivered')
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Helpful indexes for filtering and reporting
CREATE INDEX idx_vehicles_customer ON vehicles (customer_id);
CREATE INDEX idx_bookings_vehicle ON service_bookings (vehicle_id);
CREATE INDEX idx_bookings_status ON service_bookings (booking_status);
CREATE INDEX idx_bookings_preferred_date ON service_bookings (preferred_date);
CREATE INDEX idx_job_cards_status ON job_cards (job_status);
CREATE INDEX idx_job_cards_promised_date ON job_cards (promised_date);
CREATE INDEX idx_job_cards_technician ON job_cards (technician_id);
