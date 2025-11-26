# Bookit Flight Booking System - Project Report

## Executive Summary

**Bookit** is a comprehensive Flight Booking and Reservation System built using microservices architecture for a single private airline company. The system leverages modern technologies including MERN stack, Apache Kafka for event streaming, Redis for caching, and NGINX as an API gateway to provide a scalable, resilient, and high-performance booking platform.

**Project Type:** Academic Term Project  
**Technology Stack:** MongoDB, Express.js, React, Node.js, Kafka, Redis, Docker  
**Architecture:** Event-Driven Microservices  
**Deployment:** Docker Compose with local development support

---

## Table of Contents

1. [System Architecture](#system-architecture)
2. [Microservices Overview](#microservices-overview)
3. [Kafka Event Flows](#kafka-event-flows)
4. [Frontend Applications](#frontend-applications)
5. [Infrastructure Components](#infrastructure-components)
6. [System Workflow](#system-workflow)
7. [API Documentation](#api-documentation)
8. [Database Schema](#database-schema)
9. [Features Implemented](#features-implemented)
10. [Deployment Guide](#deployment-guide)

---

## System Architecture

The Bookit system follows a **microservices architecture** with event-driven communication using Apache Kafka. The architecture ensures loose coupling, scalability, and fault tolerance.

```mermaid
graph TB
    subgraph "Frontend Layer"
        AdminUI[Admin Dashboard<br/>Port 3010]
        CustomerUI[Customer App<br/>Port 3011]
    end
    
    subgraph "API Gateway"
        NGINX[NGINX Reverse Proxy<br/>Port 8080]
    end
    
    subgraph "Microservices Layer"
        Auth[Auth Service<br/>Port 3000]
        Flight[Flight Service<br/>Port 3001]
        Pricing[Pricing Service<br/>Port 3002]
        Search[Search Service<br/>Port 3003]
        Booking[Booking Service<br/>Port 3004]
        Notification[Notification Service<br/>Port 3006]
        Admin[Admin Service<br/>Port 3007]
    end
    
    subgraph "Data Layer"
        MongoDB[(MongoDB<br/>Port 27020)]
        Redis[(Redis Cache<br/>Port 6379)]
    end
    
    subgraph "Event Streaming"
        Kafka[Apache Kafka<br/>Port 29092]
        Zookeeper[Zookeeper<br/>Port 2181]
    end
    
    AdminUI --> NGINX
    CustomerUI --> NGINX
    NGINX --> Auth
    NGINX --> Flight
    NGINX --> Pricing
    NGINX --> Search
    NGINX --> Booking
    NGINX --> Notification
    NGINX --> Admin
    
    Auth --> MongoDB
    Flight --> MongoDB
    Flight --> Kafka
    Pricing --> MongoDB
    Pricing --> Kafka
    Pricing --> Redis
    Search --> MongoDB
    Search --> Redis
    Search --> Kafka
    Booking --> MongoDB
    Booking --> Redis
    Booking --> Kafka
    Notification --> Kafka
    Admin --> MongoDB
    
    Kafka --> Zookeeper
```

### Architecture Highlights

- **Separation of Concerns:** Each microservice handles a specific business domain
- **Event-Driven Communication:** Kafka enables asynchronous, decoupled service communication
- **Caching Layer:** Redis improves performance for frequently accessed data
- **API Gateway:** NGINX provides a single entry point with routing and load balancing
- **Scalability:** Services can be scaled independently based on demand

---

## Microservices Overview

### 1. Auth Service (Port 3000)

**Purpose:** User authentication and authorization

**Responsibilities:**
- User registration (customers and admins)
- User login with JWT token generation
- Password hashing using bcrypt
- Role-based access control (admin/customer)

**Key Endpoints:**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

**Technologies:** Express.js, MongoDB, JWT, bcrypt

---

### 2. Flight Service (Port 3001)

**Purpose:** Flight management and CRUD operations

**Responsibilities:**
- Create, read, update, delete flights
- Flight search by source, destination, and date
- Publish flight creation events to Kafka

**Key Endpoints:**
- `POST /api/flights/create` - Create new flight
- `GET /api/flights/` - Get all flights
- `GET /api/flights/search` - Search flights
- `PUT /api/flights/:id` - Update flight
- `DELETE /api/flights/:id` - Delete flight

**Kafka Events Published:**
- **Topic:** `flight-events`
- **Event Type:** `flight_created`
- **Payload:** `{ type, flightId, basePrice, seatsTotal }`

**Technologies:** Express.js, MongoDB, Kafka Producer

---

### 3. Pricing Service (Port 3002)

**Purpose:** Dynamic pricing calculation and seat availability management

**Responsibilities:**
- Calculate dynamic prices based on seat occupancy
- Track seat availability (total seats, booked seats)
- Listen to flight creation and booking events
- Publish price update events
- Cache pricing data in Redis

**Key Endpoints:**
- `GET /api/pricing/get/:flightId` - Get current price and availability
- `POST /api/pricing/update-seats` - Manual seat update (fallback)

**Kafka Events Consumed:**
- **Topic:** `flight-events` → Event: `flight_created`
- **Topic:** `booking-events` → Event: `seat_booked`

**Kafka Events Published:**
- **Topic:** `price-events`
- **Event Type:** `price_updated`
- **Payload:** `{ type, flightId, newPrice }`

**Dynamic Pricing Logic:**
```javascript
// Price increases as occupancy increases
occupancyRate = seatsBooked / seatsTotal
currentPrice = basePrice * (1 + occupancyRate * multiplier)
```

**Technologies:** Express.js, MongoDB, Kafka Consumer/Producer, Redis

---

### 4. Search Service (Port 3003)

**Purpose:** Optimized flight search with caching

**Responsibilities:**
- Fast flight search with Redis caching
- Listen to price update events to invalidate cache
- Provide search results with current pricing

**Key Endpoints:**
- `GET /api/search?source=&destination=&date=` - Search flights

**Kafka Events Consumed:**
- **Topic:** `price-events` → Event: `price_updated`

**Caching Strategy:**
- Cache search results with TTL
- Invalidate cache on price updates
- Reduce database load for frequent searches

**Technologies:** Express.js, MongoDB, Redis, Kafka Consumer

---

### 5. Booking Service (Port 3004)

**Purpose:** Booking creation, confirmation, and reservation management

**Responsibilities:**
- Create pending bookings with seat reservation
- Confirm bookings after payment
- Manage reservation TTL (Time To Live)
- Publish booking confirmation events
- Track user booking history

**Key Endpoints:**
- `POST /api/bookings/create` - Create pending booking
- `POST /api/bookings/confirm` - Confirm booking with payment
- `POST /api/bookings/confirm-test` - Test booking confirmation
- `GET /api/bookings/user/:userId` - Get user's bookings

**Kafka Events Published:**
- **Topic:** `booking-events`
- **Event Type:** `seat_booked`
- **Payload:** `{ type, flightId, seatsBooked, bookingId }`

**Reservation Flow:**
1. User creates booking → Status: PENDING
2. Seats reserved in Redis with TTL (default 600s)
3. User completes payment
4. Booking confirmed → Status: CONFIRMED
5. Kafka event published to update pricing
6. Reservation removed from Redis

**Technologies:** Express.js, MongoDB, Redis, Kafka Producer, MongoDB Transactions

---

### 6. Notification Service (Port 3006)

**Purpose:** Send notifications for booking events

**Responsibilities:**
- Listen to booking, payment, and reservation events
- Send email notifications (simulated)
- Log notification activities

**Kafka Events Consumed:**
- **Topic:** `booking-events` → Event: `seat_booked`
- **Topic:** `payment-events` → Event: `payment_completed`
- **Topic:** `reservation-events` → Event: `reservation_created`

**Technologies:** Express.js, Kafka Consumer, Nodemailer (for email)

---

### 7. Admin Service (Port 3007)

**Purpose:** Admin-specific operations and analytics

**Responsibilities:**
- Admin dashboard data aggregation
- Flight statistics
- Booking analytics
- User management

**Key Endpoints:**
- `GET /api/admin/stats` - Get system statistics
- `GET /api/admin/flights` - Get all flights with details
- `GET /api/admin/bookings` - Get all bookings

**Technologies:** Express.js, MongoDB

---

## Kafka Event Flows

The system uses **Apache Kafka** for asynchronous, event-driven communication between microservices. This ensures loose coupling and enables real-time updates across services.

### Event Flow Diagram

```mermaid
graph LR
    subgraph "Event Publishers"
        FS[Flight Service]
        BS[Booking Service]
        PS[Pricing Service]
    end
    
    subgraph "Kafka Topics"
        FE[flight-events]
        BE[booking-events]
        PE[price-events]
    end
    
    subgraph "Event Consumers"
        PS2[Pricing Service]
        SS[Search Service]
        NS[Notification Service]
    end
    
    FS -->|flight_created| FE
    FE -->|flight_created| PS2
    
    BS -->|seat_booked| BE
    BE -->|seat_booked| PS2
    BE -->|seat_booked| NS
    
    PS -->|price_updated| PE
    PE -->|price_updated| SS
    
    style FE fill:#ff6b6b
    style BE fill:#4ecdc4
    style PE fill:#ffe66d
```

### Detailed Event Flows

#### 1. Flight Creation Flow

**Trigger:** Admin creates a new flight

```mermaid
sequenceDiagram
    participant Admin as Admin UI
    participant FS as Flight Service
    participant Kafka as Kafka
    participant PS as Pricing Service
    participant Redis as Redis Cache
    
    Admin->>FS: POST /api/flights/create
    FS->>FS: Save flight to MongoDB
    FS->>Kafka: Publish flight_created event
    Note over Kafka: Topic: flight-events<br/>Payload: {type, flightId, basePrice, seatsTotal}
    Kafka->>PS: Consume flight_created
    PS->>PS: Create pricing record<br/>currentPrice = basePrice<br/>seatsBooked = 0
    PS->>Redis: Cache pricing data
    PS-->>Admin: Flight created successfully
```

**Event Details:**
- **Topic:** `flight-events`
- **Event Type:** `flight_created`
- **Publisher:** Flight Service
- **Consumers:** Pricing Service
- **Payload:**
  ```json
  {
    "type": "flight_created",
    "flightId": "507f1f77bcf86cd799439011",
    "basePrice": 5000,
    "seatsTotal": 180
  }
  ```

---

#### 2. Booking Confirmation Flow

**Trigger:** Customer confirms booking after payment

```mermaid
sequenceDiagram
    participant Customer as Customer UI
    participant BS as Booking Service
    participant Redis as Redis
    participant Kafka as Kafka
    participant PS as Pricing Service
    participant NS as Notification Service
    
    Customer->>BS: POST /api/bookings/confirm
    BS->>BS: Check reservation in Redis
    BS->>BS: Update booking status to CONFIRMED
    BS->>Kafka: Publish seat_booked event
    Note over Kafka: Topic: booking-events<br/>Payload: {type, flightId, seatsBooked, bookingId}
    BS->>Redis: Remove reservation
    BS-->>Customer: Booking confirmed
    
    Kafka->>PS: Consume seat_booked
    PS->>PS: Update seatsBooked count
    PS->>PS: Recalculate dynamic price
    PS->>Kafka: Publish price_updated event
    Note over Kafka: Topic: price-events<br/>Payload: {type, flightId, newPrice}
    PS->>Redis: Update cached price
    
    Kafka->>NS: Consume seat_booked
    NS->>NS: Send confirmation email
```

**Event Details:**
- **Topic:** `booking-events`
- **Event Type:** `seat_booked`
- **Publisher:** Booking Service
- **Consumers:** Pricing Service, Notification Service
- **Payload:**
  ```json
  {
    "type": "seat_booked",
    "flightId": "507f1f77bcf86cd799439011",
    "seatsBooked": 2,
    "bookingId": "507f1f77bcf86cd799439012"
  }
  ```

---

#### 3. Price Update Flow

**Trigger:** Pricing Service recalculates price after booking

```mermaid
sequenceDiagram
    participant PS as Pricing Service
    participant Kafka as Kafka
    participant SS as Search Service
    participant Redis as Redis Cache
    
    PS->>PS: Recalculate dynamic price
    PS->>Kafka: Publish price_updated event
    Note over Kafka: Topic: price-events<br/>Payload: {type, flightId, newPrice}
    Kafka->>SS: Consume price_updated
    SS->>Redis: Invalidate search cache for flight
    SS->>SS: Next search will fetch updated price
```

**Event Details:**
- **Topic:** `price-events`
- **Event Type:** `price_updated`
- **Publisher:** Pricing Service
- **Consumers:** Search Service
- **Payload:**
  ```json
  {
    "type": "price_updated",
    "flightId": "507f1f77bcf86cd799439011",
    "newPrice": 5750
  }
  ```

---

### Kafka Topics Summary

| Topic | Publishers | Consumers | Event Types |
|-------|-----------|-----------|-------------|
| `flight-events` | Flight Service | Pricing Service | `flight_created` |
| `booking-events` | Booking Service | Pricing Service, Notification Service | `seat_booked` |
| `price-events` | Pricing Service | Search Service | `price_updated` |
| `payment-events` | (Future) Payment Service | Notification Service | `payment_completed` |
| `reservation-events` | (Future) Booking Service | Notification Service | `reservation_created` |

---

## Frontend Applications

### 1. Admin Dashboard (Port 3010)

**Purpose:** Flight management interface for airline administrators

**Features:**
- ✅ Admin login with JWT authentication
- ✅ Flight creation with form validation
- ✅ Flight list with real-time updates
- ✅ Flight editing and deletion
- ✅ Modern, responsive UI with React
- ✅ Dashboard analytics (future enhancement)

**Technology Stack:**
- React 18
- React Router for navigation
- Axios for API calls
- CSS3 for styling
- JWT for authentication

**Key Pages:**
- Login Page
- Dashboard
- Flight List
- Create Flight
- Edit Flight

**API Integration:**
- Auth Service: `/api/auth/login`
- Flight Service: `/api/flights/*`
- Admin Service: `/api/admin/*`

---

### 2. Customer Application (Port 3011)

**Purpose:** Flight booking interface for customers

**Features:**
- ✅ Customer registration and login
- ✅ Flight search with filters (source, destination, date)
- ✅ Dynamic pricing display
- ✅ Complete booking flow
- ✅ Payment simulation
- ✅ Booking confirmation
- ✅ My Bookings page
- ✅ User profile management
- ✅ Responsive design

**Technology Stack:**
- React 18
- React Router for navigation
- Axios for API calls
- CSS3 for modern styling
- JWT for authentication

**Key Pages:**
- Home / Search Page
- Flight Search Results
- Flight Details
- Booking Form
- Payment Page
- Booking Confirmation
- My Bookings
- User Profile

**Booking Flow:**
1. Search flights by source, destination, date
2. View available flights with current prices
3. Select flight and enter passenger details
4. Create booking (status: PENDING)
5. Proceed to payment (simulated)
6. Confirm booking (status: CONFIRMED)
7. View booking confirmation

**API Integration:**
- Auth Service: `/api/auth/*`
- Search Service: `/api/search`
- Booking Service: `/api/bookings/*`
- Pricing Service: `/api/pricing/*`

---

## Infrastructure Components

### 1. MongoDB (Port 27020)

**Purpose:** Primary database for all microservices

**Configuration:**
- Replica Set: `rs0`
- Connection String (Local): `mongodb://localhost:27020/?replicaSet=rs0`
- Connection String (Container): `mongodb://mongo:27020/?replicaSet=rs0`

**Databases:**
- `auth-db` - User accounts
- `flight-db` - Flight information
- `pricing-db` - Pricing and availability
- `booking-db` - Bookings and reservations
- `search-db` - Search indexes
- `notification-db` - Notification logs
- `admin-db` - Admin analytics

**Key Collections:**
- `users` - User accounts with roles
- `flights` - Flight schedules and details
- `prices` - Dynamic pricing data
- `bookings` - Booking records
- `notifications` - Notification history

---

### 2. Redis (Port 6379)

**Purpose:** Caching layer for performance optimization

**Use Cases:**
- **Pricing Service:** Cache flight prices to reduce database queries
- **Search Service:** Cache search results for faster responses
- **Booking Service:** Store temporary seat reservations with TTL

**Key Patterns:**
- `price:{flightId}` - Cached pricing data
- `search:{source}:{destination}:{date}` - Cached search results
- `reservation:{bookingId}` - Temporary seat reservations (TTL: 600s)

**Benefits:**
- Reduced database load
- Faster response times
- Temporary data storage with automatic expiration

---

### 3. Apache Kafka (Port 29092)

**Purpose:** Event streaming platform for asynchronous communication

**Configuration:**
- Broker: `localhost:29092` (local) / `kafka:9092` (container)
- Zookeeper: `localhost:2181`

**Topics:**
- `flight-events` - Flight lifecycle events
- `booking-events` - Booking and reservation events
- `price-events` - Price update events
- `payment-events` - Payment transaction events
- `reservation-events` - Reservation lifecycle events

**Consumer Groups:**
- `pricing-service-group` - Pricing Service consumers
- `notification-service-group` - Notification Service consumers
- `search-service-group` - Search Service consumers

---

### 4. NGINX (Port 8080)

**Purpose:** API Gateway and reverse proxy

**Configuration:**
- Routes all `/api/*` requests to appropriate microservices
- Load balancing (future enhancement)
- SSL termination (future enhancement)

**Routing Table:**
```
/api/auth/*          → Auth Service (3000)
/api/flights/*       → Flight Service (3001)
/api/pricing/*       → Pricing Service (3002)
/api/search/*        → Search Service (3003)
/api/bookings/*      → Booking Service (3004)
/api/notifications/* → Notification Service (3006)
/api/admin/*         → Admin Service (3007)
```

---

## System Workflow

### Complete Booking Workflow

```mermaid
graph TD
    A[Customer Opens App] --> B[Search Flights]
    B --> C{Flights Available?}
    C -->|No| B
    C -->|Yes| D[View Flight Details]
    D --> E[Select Flight]
    E --> F[Enter Passenger Details]
    F --> G[Create Booking - PENDING]
    G --> H[Seats Reserved in Redis - TTL 600s]
    H --> I[Proceed to Payment]
    I --> J{Payment Successful?}
    J -->|No| K[Booking Expires after TTL]
    J -->|Yes| L[Confirm Booking]
    L --> M[Booking Status: CONFIRMED]
    M --> N[Kafka Event: seat_booked]
    N --> O[Pricing Service Updates Price]
    O --> P[Notification Service Sends Email]
    P --> Q[Customer Receives Confirmation]
    
    style G fill:#ffe66d
    style M fill:#4ecdc4
    style N fill:#ff6b6b
```

### Admin Flight Creation Workflow

```mermaid
graph TD
    A[Admin Logs In] --> B[Navigate to Create Flight]
    B --> C[Fill Flight Details Form]
    C --> D{Validation Passed?}
    D -->|No| C
    D -->|Yes| E[Submit Flight]
    E --> F[Flight Service Saves to MongoDB]
    F --> G[Kafka Event: flight_created]
    G --> H[Pricing Service Creates Price Record]
    H --> I[Price Cached in Redis]
    I --> J[Flight Available for Search]
    
    style G fill:#ff6b6b
    style H fill:#ffe66d
```

---

## API Documentation

### Auth Service APIs

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "customer"  // or "admin"
}

Response:
{
  "message": "User registered successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "customer"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "customer"
  }
}
```

---

### Flight Service APIs

#### Create Flight
```http
POST /api/flights/create
Content-Type: application/json
Authorization: Bearer <admin_token>

{
  "flightNumber": "BK101",
  "source": "Mumbai",
  "destination": "Delhi",
  "flightDate": "2025-12-01",
  "departureTime": "10:00",
  "arrivalTime": "12:30",
  "basePrice": 5000,
  "totalSeats": 180
}

Response:
{
  "message": "Flight created",
  "flight": {
    "_id": "507f1f77bcf86cd799439011",
    "flightNumber": "BK101",
    "source": "Mumbai",
    "destination": "Delhi",
    "flightDate": "2025-12-01T00:00:00.000Z",
    "departureTime": "10:00",
    "arrivalTime": "12:30",
    "basePrice": 5000,
    "totalSeats": 180
  }
}
```

#### Search Flights
```http
GET /api/flights/search?source=Mumbai&destination=Delhi&date=2025-12-01

Response:
{
  "flights": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "flightNumber": "BK101",
      "source": "Mumbai",
      "destination": "Delhi",
      "flightDate": "2025-12-01T00:00:00.000Z",
      "departureTime": "10:00",
      "arrivalTime": "12:30",
      "basePrice": 5000,
      "totalSeats": 180
    }
  ]
}
```

---

### Pricing Service APIs

#### Get Flight Price
```http
GET /api/pricing/get/507f1f77bcf86cd799439011

Response:
{
  "_id": "507f1f77bcf86cd799439012",
  "flightId": "507f1f77bcf86cd799439011",
  "basePrice": 5000,
  "currentPrice": 5750,
  "seatsTotal": 180,
  "seatsBooked": 45
}
```

---

### Booking Service APIs

#### Create Booking
```http
POST /api/bookings/create
Content-Type: application/json
Authorization: Bearer <user_token>

{
  "flightId": "507f1f77bcf86cd799439011",
  "userId": "507f1f77bcf86cd799439013",
  "seatsRequested": 2
}

Response:
{
  "bookingId": "507f1f77bcf86cd799439014",
  "amount": 11500,
  "message": "Proceed to payment"
}
```

#### Confirm Booking
```http
POST /api/bookings/confirm
Content-Type: application/json
Authorization: Bearer <user_token>

{
  "bookingId": "507f1f77bcf86cd799439014",
  "paymentRef": "PAY-123456789"
}

Response:
{
  "confirmed": true,
  "bookingId": "507f1f77bcf86cd799439014",
  "message": "Booking confirmed"
}
```

#### Get User Bookings
```http
GET /api/bookings/user/507f1f77bcf86cd799439013
Authorization: Bearer <user_token>

Response:
{
  "bookings": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "flightId": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439013",
      "seatsRequested": 2,
      "amount": 11500,
      "status": "CONFIRMED",
      "paymentRef": "PAY-123456789",
      "createdAt": "2025-11-26T10:30:00.000Z"
    }
  ]
}
```

---

## Database Schema

### Users Collection (Auth Service)
```javascript
{
  _id: ObjectId,
  firstName: String,
  lastName: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: ['customer', 'admin']),
  createdAt: Date,
  updatedAt: Date
}
```

### Flights Collection (Flight Service)
```javascript
{
  _id: ObjectId,
  flightNumber: String (unique),
  source: String,
  destination: String,
  flightDate: Date,
  departureTime: String,
  arrivalTime: String,
  basePrice: Number,
  totalSeats: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Prices Collection (Pricing Service)
```javascript
{
  _id: ObjectId,
  flightId: String (unique),
  basePrice: Number,
  currentPrice: Number,
  seatsTotal: Number,
  seatsBooked: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Bookings Collection (Booking Service)
```javascript
{
  _id: ObjectId,
  flightId: String,
  userId: String,
  seatsRequested: Number,
  amount: Number,
  status: String (enum: ['PENDING', 'CONFIRMED', 'CANCELLED']),
  paymentRef: String,
  createdAt: Date,
  updatedAt: Date
}
```

---

## Features Implemented

### ✅ Core Features

- [x] User authentication and authorization (JWT)
- [x] Role-based access control (Admin/Customer)
- [x] Flight CRUD operations
- [x] Dynamic pricing based on seat occupancy
- [x] Flight search with filters
- [x] Booking creation and confirmation
- [x] Seat reservation with TTL
- [x] Event-driven architecture with Kafka
- [x] Redis caching for performance
- [x] Admin dashboard
- [x] Customer booking interface
- [x] API Gateway with NGINX
- [x] MongoDB replica set
- [x] Docker containerization

### ✅ Advanced Features

- [x] Asynchronous event processing
- [x] Distributed caching
- [x] Temporary seat reservations
- [x] MongoDB transactions for booking confirmation
- [x] Kafka fallback mechanism (HTTP API)
- [x] Responsive UI design
- [x] Real-time price updates
- [x] Booking history tracking

### 🔄 Future Enhancements

- [ ] Real-time seat map visualization
- [ ] Payment gateway integration (Stripe/Razorpay)
- [ ] Email notifications (SMTP integration)
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Booking cancellation and refunds
- [ ] Flight delay notifications
- [ ] Loyalty program
- [ ] Mobile app (React Native)

---

## Deployment Guide

### Prerequisites

- Node.js v14+
- Docker & Docker Compose
- MongoDB Compass (optional)
- Git

### Quick Start

#### 1. Clone Repository
```bash
git clone <repository-url>
cd TrySecondAG
```

#### 2. Start Infrastructure
```bash
docker-compose up -d
```

This starts:
- MongoDB (Port 27020)
- Kafka (Port 29092)
- Zookeeper (Port 2181)
- Redis (Port 6379)
- NGINX (Port 8080)

#### 3. Start All Services
```powershell
.\start-all-services.ps1
```

This script:
- Installs dependencies for all services
- Starts all 7 microservices
- Starts both frontend applications

#### 4. Access Applications

- **Admin Dashboard:** http://localhost:3010
- **Customer App:** http://localhost:3011
- **API Gateway:** http://localhost:8080

#### 5. Create Test Users

**Admin User:**
```bash
POST http://localhost:8080/api/auth/register
{
  "firstName": "Admin",
  "lastName": "User",
  "email": "admin@bookit.com",
  "password": "admin123",
  "role": "admin"
}
```

**Customer User:**
```bash
POST http://localhost:8080/api/auth/register
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### 6. Stop All Services
```powershell
.\stop-all-services.ps1
```

---

### Manual Deployment

#### Backend Services

```bash
# Install dependencies
cd services/auth-service && npm install
cd services/flight-service && npm install
cd services/pricing-service && npm install
cd services/search-service && npm install
cd services/booking-service && npm install
cd services/notification-service && npm install
cd services/admin-service && npm install

# Start services (in separate terminals)
cd services/auth-service && npm start
cd services/flight-service && npm start
cd services/pricing-service && npm start
cd services/search-service && npm start
cd services/booking-service && npm start
cd services/notification-service && npm start
cd services/admin-service && npm start
```

#### Frontend Applications

```bash
# Install dependencies
cd frontend/admin-side && npm install
cd frontend/customer-side && npm install

# Start applications
cd frontend/admin-side && npm start    # Port 3010
cd frontend/customer-side && npm start # Port 3011
```

---

## Service Ports Reference

| Component | Port | URL |
|-----------|------|-----|
| **Frontend** |
| Admin Dashboard | 3010 | http://localhost:3010 |
| Customer App | 3011 | http://localhost:3011 |
| **Backend Services** |
| Auth Service | 3000 | http://localhost:3000 |
| Flight Service | 3001 | http://localhost:3001 |
| Pricing Service | 3002 | http://localhost:3002 |
| Search Service | 3003 | http://localhost:3003 |
| Booking Service | 3004 | http://localhost:3004 |
| Notification Service | 3006 | http://localhost:3006 |
| Admin Service | 3007 | http://localhost:3007 |
| **Infrastructure** |
| NGINX Gateway | 8080 | http://localhost:8080 |
| MongoDB | 27020 | mongodb://localhost:27020 |
| Redis | 6379 | redis://localhost:6379 |
| Kafka | 29092 | localhost:29092 |
| Zookeeper | 2181 | localhost:2181 |

---

## Troubleshooting

### Port Conflicts

```powershell
# Find process using port
netstat -ano | findstr :<PORT>

# Kill process
taskkill /PID <PID> /F
```

### Services Not Starting

1. Check Docker containers: `docker ps`
2. Check service logs in terminal windows
3. Verify dependencies: `npm install`
4. Check MongoDB connection: `mongodb://localhost:27020/?replicaSet=rs0`

### Kafka Connection Issues

1. Ensure Kafka and Zookeeper are running: `docker ps`
2. Check Kafka broker: `localhost:29092`
3. Verify topic creation: Use Kafka CLI tools

### Frontend Issues

1. Clear browser cache
2. Check backend services are running
3. Verify NGINX gateway: http://localhost:8080/health
4. Check API endpoints in browser DevTools

---

## Security Considerations

### Implemented

- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt (salt rounds: 10)
- ✅ Protected API routes with middleware
- ✅ CORS configuration
- ✅ Input validation
- ✅ Role-based access control

### Recommended for Production

- [ ] HTTPS/SSL certificates
- [ ] Rate limiting
- [ ] API key authentication for service-to-service communication
- [ ] Environment variable encryption
- [ ] Database connection encryption
- [ ] Security headers (Helmet.js)
- [ ] SQL injection prevention (using Mongoose)
- [ ] XSS protection

---

## Performance Optimizations

### Implemented

- ✅ Redis caching for pricing data
- ✅ Redis caching for search results
- ✅ Kafka for asynchronous processing
- ✅ Database indexing (MongoDB)
- ✅ Connection pooling

### Recommended for Production

- [ ] CDN for static assets
- [ ] Image optimization
- [ ] Lazy loading
- [ ] Code splitting
- [ ] Compression (gzip)
- [ ] Load balancing
- [ ] Horizontal scaling
- [ ] Database sharding

---

## Testing

### Manual Testing

1. **Admin Flow:**
   - Login as admin
   - Create flight
   - View flight list
   - Edit flight
   - Delete flight

2. **Customer Flow:**
   - Register as customer
   - Login
   - Search flights
   - View flight details
   - Create booking
   - Simulate payment
   - Confirm booking
   - View booking history

3. **Kafka Events:**
   - Monitor console logs for event publishing
   - Verify pricing updates after booking
   - Check cache invalidation

### Automated Testing (Future)

- Unit tests with Jest
- Integration tests with Supertest
- End-to-end tests with Cypress
- Load testing with Artillery

---

## Project Statistics

- **Total Microservices:** 7
- **Frontend Applications:** 2
- **Infrastructure Components:** 4 (MongoDB, Kafka, Redis, NGINX)
- **Kafka Topics:** 5
- **Total API Endpoints:** 25+
- **Database Collections:** 7+
- **Lines of Code:** ~10,000+

---

## Conclusion

The **Bookit Flight Booking System** successfully demonstrates a modern, scalable microservices architecture with event-driven communication. The system leverages industry-standard technologies and best practices to deliver a robust flight booking platform.

### Key Achievements

1. **Microservices Architecture:** Successfully implemented 7 independent, loosely-coupled services
2. **Event-Driven Design:** Kafka enables real-time, asynchronous communication
3. **Dynamic Pricing:** Implemented occupancy-based pricing algorithm
4. **Caching Strategy:** Redis improves performance significantly
5. **Full-Stack Implementation:** Complete admin and customer interfaces
6. **Scalability:** Architecture supports horizontal scaling
7. **Resilience:** Kafka fallback mechanisms ensure reliability

### Learning Outcomes

- Microservices design patterns
- Event-driven architecture
- Distributed systems challenges
- Caching strategies
- API Gateway implementation
- Docker containerization
- React frontend development
- MongoDB transactions
- Kafka event streaming

---

## References

- [MongoDB Documentation](https://docs.mongodb.com/)
- [Apache Kafka Documentation](https://kafka.apache.org/documentation/)
- [Redis Documentation](https://redis.io/documentation)
- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [NGINX Documentation](https://nginx.org/en/docs/)
- [Docker Documentation](https://docs.docker.com/)

---

**Bookit** - Your Flight Partner ✈️

*Project developed as part of Software Development Term Project*  
*Nirma University, M.Tech - Semester 1*  
*November 2025*
