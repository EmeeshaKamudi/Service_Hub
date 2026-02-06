# Project Specification: Online Service Provider Management System

## 1. Project Overview
Build a RESTful API for an "Online Service Provider Management System." This system automates the booking and delivery of home services (electricians, plumbers, etc.). It connects Customers with Service Providers and manages the booking lifecycle from request to payment.

**Core Architecture:** RESTful API.
**Key Goals:** Efficiency, Transparency, and Scalability.

## 2. User Roles
1.  **Admin:** Full access to manage users, services, and view reports.
2.  **Customer:** Can search services, book appointments, and pay.
3.  **Service Provider:** Can manage their profile, accept jobs, and update status.

---

## 3. Database Schema & Data Models
Create the following entities with the specified fields. Ensure appropriate Foreign Keys and relationships.

### A. Customers
* **id:** UUID/Integer (Primary Key)
* **name:** String
* **contact_number:** String
* **email:** String (Unique)
* **address:** Text
* **password_hash:** String (for authentication)
* **created_at:** Timestamp

### B. Service Providers
* **id:** UUID/Integer (Primary Key)
* **name:** String
* **category:** String (e.g., Electrician, Plumber)
* **contact_details:** String
* **experience_years:** Integer
* **availability_status:** Boolean (Available/Unavailable)
* **admin_approved:** Boolean (Default: False)
* **created_at:** Timestamp

### C. Services (Catalog)
* **id:** UUID/Integer (Primary Key)
* **service_name:** String
* **description:** Text
* **base_price:** Decimal/Float
* **active:** Boolean (Default: True)

### D. Bookings
* **id:** UUID/Integer (Primary Key)
* **customer_id:** Foreign Key -> Customers
* **provider_id:** Foreign Key -> Service Providers
* **service_id:** Foreign Key -> Services
* **booking_date:** DateTime (Preferred date/time)
* **location:** Text (Service address)
* **status:** Enum/String (`Pending`, `In Progress`, `Completed`, `Cancelled`)
* **created_at:** Timestamp

### E. Payments
* **id:** UUID/Integer (Primary Key)
* **booking_id:** Foreign Key -> Bookings
* **amount:** Decimal/Float
* **payment_date:** DateTime
* **payment_method:** String
* **status:** String (`Paid`, `Refunded`)

---

## 4. API Endpoints (CRUD Requirements)

Implement standard CRUD operations following REST conventions. Return JSON responses.

### 4.1 Customer Management
* `POST /customers`: Register a new customer.
* `GET /customers`: Admin view all customers.
* `GET /customers/:id`: View specific customer profile.
* `PUT /customers/:id`: Update personal info (contact, address).
* `DELETE /customers/:id`: Remove inactive accounts.

### 4.2 Service Provider Management
* `POST /providers`: Register a new provider (sets `admin_approved` to false).
* `GET /providers`: View all providers.
* `GET /providers/:id`: View specific provider details.
* `PUT /providers/:id`: Update availability or contact info.
* `DELETE /providers/:id`: Block or remove a provider.

### 4.3 Service Catalog Management
* `POST /services`: Admin adds a new service type.
* `GET /services`: List all available services.
* `GET /services/:id`: Get details of a specific service.
* `PUT /services/:id`: Update price or name.
* `DELETE /services/:id`: Remove a service.

### 4.4 Booking & Payment Management
* `POST /bookings`: Customer creates a booking (Status defaults to `Pending`).
* `GET /bookings`: View all bookings.
* `GET /bookings/:id`: View specific booking details.
* `PUT /bookings/:id`: Provider updates status (e.g., `Pending` -> `In Progress` -> `Completed`).
* `DELETE /bookings/:id`: Cancel a booking.
* `POST /payments`: Record a payment for a completed booking.

---

## 5. Special Features & Business Logic

### 5.1 Reporting (View by Range)
Implement date filtering for Bookings and Payments to generate reports.
* **Endpoint:** `GET /bookings` and `GET /payments` should accept query parameters.
    * *Example:* `GET /bookings?start_date=2023-01-01&end_date=2023-01-31`
    * Logic: Return records strictly within the provided date range.

### 5.2 Status Workflow
* Bookings must flow strictly: `Pending` -> `In Progress` -> `Completed`.
* Payments can only be created for bookings marked as `Completed`.

### 5.3 Approval System
* New Service Providers cannot be assigned to bookings until `admin_approved` is set to `True` by an Admin.