-- ============================================================================
-- Sample Seed Data (Synthetic / Non-personal)
-- Run AFTER schema.sql
-- ============================================================================

USE vehicle_service_centre;

-- 1. Customers
INSERT INTO customers (customer_code, full_name, phone, email, address) VALUES
('CUST-1001', 'Aarav Mehta',    '9876543210', 'aarav.mehta@example.com',    '14 MG Road, Bengaluru'),
('CUST-1002', 'Priya Nair',     '9876543211', 'priya.nair@example.com',     '27 Anna Salai, Chennai'),
('CUST-1003', 'Rohan Kulkarni', '9876543212', 'rohan.kulkarni@example.com', '8 FC Road, Pune'),
('CUST-1004', 'Sneha Verma',    '9876543213', 'sneha.verma@example.com',    '42 Park Street, Kolkata'),
('CUST-1005', 'Vikram Desai',   '9876543214', 'vikram.desai@example.com',   '5 CG Road, Ahmedabad');

-- 2. Vehicles
INSERT INTO vehicles (registration_number, make, model, year, fuel_type, customer_id, odometer_reading) VALUES
('KA01AB1234', 'Maruti Suzuki', 'Swift',       2021, 'Petrol',   1, 32450),
('KA01CD5678', 'Hyundai',       'Creta',       2023, 'Diesel',   1, 18900),
('TN09EF2345', 'Honda',         'City',        2020, 'Petrol',   2, 46200),
('MH12GH6789', 'Tata',          'Nexon EV',    2024, 'Electric', 3, 12150),
('WB02JK3456', 'Toyota',        'Innova Hycross', 2023, 'Hybrid', 4, 29800),
('GJ01LM9012', 'Mahindra',      'XUV700',      2022, 'Diesel',   5, 41300);

-- 3. Technicians
INSERT INTO technicians (technician_code, full_name, skill_area, phone, availability_status) VALUES
('TECH-01', 'Karthik Rao',     'Engine & Periodic Service', '9900112233', 'Busy'),
('TECH-02', 'Meera Iyer',      'Electrical & EV Systems',   '9900112234', 'Available'),
('TECH-03', 'Arjun Singh',     'Brakes & Suspension',       '9900112235', 'Busy'),
('TECH-04', 'Deepak Sharma',   'AC & Diagnostics',          '9900112236', 'Available'),
('TECH-05', 'Nikhil Joshi',    'Transmission & Alignment',  '9900112237', 'On Leave');

-- 4. Service Bookings
INSERT INTO service_bookings (booking_number, vehicle_id, booking_date, preferred_date, complaint, booking_status) VALUES
('BK-2026-0001', 1, '2026-12-10 09:30:00', '2026-12-11', '30,000 km periodic service and oil filter change', 'Completed'),
('BK-2026-0002', 2, '2026-12-14 10:15:00', '2026-12-15', 'Front brake squeaking noise during low speed braking', 'In Service'),
('BK-2026-0003', 3, '2026-12-16 11:00:00', '2026-12-17', 'AC cooling weak in afternoon traffic', 'In Service'),
('BK-2026-0004', 4, '2026-12-18 14:20:00', '2026-12-19', 'Software diagnostic check and tyre rotation', 'Confirmed'),
('BK-2026-0005', 5, '2026-12-19 09:45:00', '2026-12-22', 'Steering vibration above 80 km/h', 'Scheduled'),
('BK-2026-0006', 6, '2026-12-20 12:00:00', '2026-12-23', 'General inspection before highway trip', 'Confirmed');

-- 5. Job Cards (linked 1:1 to bookings 1..4; bookings 5 & 6 ready for conversion)
INSERT INTO job_cards (job_card_number, booking_id, technician_id, opened_date, promised_date, labour_estimate, job_status, completion_notes) VALUES
('JC-2026-0001', 1, 1, '2026-12-11 09:00:00', '2026-12-12', 3500.00, 'Completed',
 'Tasks: [DONE] Engine oil & filter replacement (1500.00); [DONE] Air filter cleaning (500.00); [DONE] 40-point inspection (1500.00). Ready for delivery.'),
('JC-2026-0002', 2, 3, '2026-12-15 10:00:00', '2026-12-18', 4200.00, 'In Progress',
 'Tasks: [IN PROGRESS] Front brake pad inspection & skimming (2200.00); [PENDING] Brake fluid bleed & road test (2000.00).'),
('JC-2026-0003', 3, 4, '2026-12-17 09:30:00', '2026-12-19', 2800.00, 'On Hold',
 'Tasks: [DONE] AC pressure diagnostics (800.00); [ON HOLD] Condenser coil flush awaiting customer approval (2000.00).'),
('JC-2026-0004', 4, 2, '2026-12-19 11:00:00', '2026-12-21', 2100.00, 'Open',
 'Tasks: [PENDING] EV battery health scan (1200.00); [PENDING] Tyre rotation & balancing (900.00).');
