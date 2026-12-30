# Vehicle Service Centre Job Card Management System

**Domain:** Automotive Service  
**Stack:** Angular 18 + Bootstrap 5 · Spring Boot 3.2 (Java 17, Spring Data JPA) · MySQL 8 (InnoDB)

---

## 1. Problem Statement, Objective, Target Users & Scope

- **Problem statement:** Vehicle service centres need to coordinate customer vehicles, service bookings, job cards, technicians, and service tasks. Paper-based job cards make it difficult to track work progress, estimate service cost, and identify delayed jobs.
- **Objective & scope:** Digitize vehicle servicing from booking to job completion using **exactly five persistent entities** (`Customer`, `Vehicle`, `ServiceBooking`, `Technician`, `JobCard`). Labour cost is estimated on each job card, and task details are stored as structured notes.
- **Target users:** Service advisors, workshop supervisors, technicians, and customers (represented in records).
- **Out of scope:** Spare-parts inventory, invoicing/payment gateway, insurance claims, and security/authentication modules.
- **Core modules:**
  1. Customer & vehicle registration
  2. Service booking & appointment scheduling
  3. Job card creation & controlled status tracking
  4. Technician allocation
  5. Service task, labour estimate, completion recording & completed jobs report

---

## 2. Database Design & ER Diagram (5 Entities)

```mermaid
erDiagram
    CUSTOMERS ||--o{ VEHICLES : "owns (1:N)"
    VEHICLES ||--o{ SERVICE_BOOKINGS : "has (1:N)"
    SERVICE_BOOKINGS ||--o| JOB_CARDS : "generates (1:0..1)"
    TECHNICIANS o|--o{ JOB_CARDS : "assigned to (0..1:N)"

    CUSTOMERS {
        bigint customer_id PK
        varchar customer_code UK "NOT NULL"
        varchar full_name "NOT NULL"
        varchar phone "NOT NULL"
        varchar email UK "NOT NULL"
        varchar address "NOT NULL"
    }

    VEHICLES {
        bigint vehicle_id PK
        varchar registration_number UK "NOT NULL"
        varchar make "NOT NULL"
        varchar model "NOT NULL"
        int year "NOT NULL, CHECK 1950..2100"
        varchar fuel_type "NOT NULL"
        bigint customer_id FK "NOT NULL"
        int odometer_reading "NOT NULL, >= 0"
    }

    SERVICE_BOOKINGS {
        bigint booking_id PK
        varchar booking_number UK "NOT NULL"
        bigint vehicle_id FK "NOT NULL"
        datetime booking_date "NOT NULL"
        date preferred_date "NOT NULL"
        text complaint "NOT NULL"
        varchar booking_status "NOT NULL"
    }

    TECHNICIANS {
        bigint technician_id PK
        varchar technician_code UK "NOT NULL"
        varchar full_name "NOT NULL"
        varchar skill_area "NOT NULL"
        varchar phone "NOT NULL"
        varchar availability_status "NOT NULL"
    }

    JOB_CARDS {
        bigint job_card_id PK
        varchar job_card_number UK "NOT NULL"
        bigint booking_id FK, UK "NOT NULL (1:1)"
        bigint technician_id FK "NULL (optional)"
        datetime opened_date "NOT NULL"
        date promised_date "NOT NULL"
        decimal labour_estimate "NOT NULL, >= 0"
        varchar job_status "NOT NULL"
        text completion_notes "NULL"
    }
```

### Relationship notes
- `Customer` **1 → 0..N** `Vehicle`
- `Vehicle` **1 → 0..N** `ServiceBooking`
- `ServiceBooking` **1 → 0..1** `JobCard` (unique FK on `job_cards.booking_id` enforces one job card per booking)
- `Technician` **0..1 → 0..N** `JobCard` (optional relationship: a job card may be unassigned initially or updated later)

---

## 3. Business Rules (Status Transitions & Deletion Rules)

### Controlled Job Card Status Transitions
| Current Status | Allowed Next Statuses | Deletable? |
|---|---|---|
| `Open` | `Open`, `In Progress`, `On Hold` | Yes |
| `In Progress` | `In Progress`, `On Hold`, `Completed` | Yes |
| `On Hold` | `On Hold`, `In Progress`, `Open` | Yes |
| `Completed` | `Completed`, `Delivered` | **No (409 Conflict)** |
| `Delivered` | `Delivered` (terminal) | **No (409 Conflict)** |

### Additional Rules Enforced in Service Layer
- **Duplicate prevention:** Normalized uppercase `registrationNumber`, `customerCode`, `email`, `bookingNumber`, `technicianCode`, and `jobCardNumber` return `409 Conflict` if duplicated.
- **One booking → one job card:** Creating a second job card for the same booking returns `409 Conflict`. Cancelled bookings cannot generate job cards (`400 Bad Request`).
- **Date & numeric validation:** `labourEstimate` must be `>= 0.00`; `promisedDate` cannot precede `openedDate`; `preferredDate` cannot precede `bookingDate`.
- **Safe deletion rules:**
  - Deleting a **customer** with vehicles → `409 Conflict`
  - Deleting a **vehicle** with bookings → `409 Conflict`
  - Deleting a **booking** with a job card → `409 Conflict`
  - Deleting a **technician** assigned to active jobs (`Open`, `In Progress`, `On Hold`) → `409 Conflict` (completed/delivered job cards are safely unlinked)
  - Deleting a **Completed** or **Delivered** job card → `409 Conflict`
- **Lifecycle sync:** Opening a job card sets its booking to `In Service`. Completing/delivering a job card sets its booking to `Completed`. Deleting an active job card returns its booking to `Confirmed`.

---

## 4. REST API Endpoint Summary

Base URL: `http://localhost:8080/api`

| Resource | Endpoints | Query Params |
|---|---|---|
| Customers | `GET/POST /api/customers`, `GET/PUT/DELETE /api/customers/{id}` | `?search=` |
| Vehicles | `GET/POST /api/vehicles`, `GET/PUT/DELETE /api/vehicles/{id}` | `?search=`, `?customerId=` |
| Service Bookings | `GET/POST /api/service-bookings`, `GET/PUT/DELETE /api/service-bookings/{id}` | `?search=`, `?status=` |
| Technicians | `GET/POST /api/technicians`, `GET/PUT/DELETE /api/technicians/{id}` | `?search=` |
| Job Cards | `GET/POST /api/job-cards`, `GET/PUT/DELETE /api/job-cards/{id}` | `?search=`, `?status=` |
| Dashboard | `GET /api/job-cards/dashboard` | — |
| Completed Report | `GET /api/job-cards/completed` | `?search=` |

Error responses use a consistent JSON format (`timestamp`, `status`, `error`, `message`, `path`, `fieldErrors`) via `@RestControllerAdvice`.

---

## 5. Project Structure

```
vehicle-service-centre/
├── database/
│   ├── schema.sql
│   └── sample-data.sql
├── postman/
│   └── Vehicle_Service_Centre_API.postman_collection.json
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/workshop/jobcard/
│       ├── config/       (CorsConfig)
│       ├── controller/   (5 REST controllers)
│       ├── dto/          (DTOs + Jakarta Bean Validation)
│       ├── exception/    (GlobalExceptionHandler + custom exceptions)
│       ├── model/        (5 JPA entities, enums, AttributeConverters)
│       ├── repository/   (5 Spring Data JPA repositories)
│       └── service/      (5 service classes with business rules)
└── frontend/
    ├── package.json
    ├── angular.json
    └── src/app/
        ├── models/       (TypeScript interfaces)
        ├── services/     (Centralized HttpClient services)
        ├── shared/       (Navbar, StatusBadge, ConfirmDialog)
        └── pages/        (Dashboard, Customers, Vehicles, Bookings, Technicians, JobCards, JobCardDetail, CompletedJobsReport)
```

---

## 6. Setup & Run Instructions

### Step 1: Initialize MySQL Database
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/sample-data.sql
```

### Step 2: Run Spring Boot Backend
Set your MySQL credentials via environment variables (no passwords are committed):
```bash
cd backend
export DB_URL="jdbc:mysql://localhost:3306/vehicle_service_centre?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
export DB_USERNAME="root"
export DB_PASSWORD="your_mysql_password"
mvn spring-boot:run
```
Backend starts on `http://localhost:8080`. Run unit tests with `mvn test`.

### Step 3: Run Angular Frontend
```bash
cd frontend
npm install
npm start
```
Frontend starts on `http://localhost:4200` and calls `http://localhost:8080/api`.

### Step 4: Postman Testing
Import `postman/Vehicle_Service_Centre_API.postman_collection.json` into Postman and run the CRUD and negative business-rule requests.

---

## 7. Test Scenarios Matrix (Section 9)

| Scenario | Steps / Input | Expected Result |
|---|---|---|
| Register customer, vehicle & booking | Add customer → register vehicle → create booking | All records persist in MySQL and appear in lists |
| Convert booking to job card & assign tech | Click **Convert** on a booking, pick a technician & estimate | Job card created (`Open`), booking updates to `In Service` |
| Controlled status progression | Update job card `Open` → `In Progress` → `Completed` | Transitions succeed; booking updates to `Completed` |
| Completed jobs report | Open **Completed Report** page | Completed/Delivered job card appears with total labour estimate |
| Duplicate vehicle registration | Submit existing registration number (e.g. `KA01AB1234`) | Rejected with HTTP `409 Conflict` |
| Invalid labour estimate | Submit negative estimate (e.g. `-500`) | Rejected by form validation and backend HTTP `400 Bad Request` |
| Invalid status transition | Attempt `Open` → `Delivered` via Postman | Rejected with HTTP `400 Bad Request` |
| Protected delete | Attempt deleting a `Completed` or `Delivered` job card | Rejected with HTTP `409 Conflict` |
