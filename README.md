# TicketSwift 

![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![NestJS](https://img.shields.io/badge/nestjs-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/postgresql-%23316192.svg?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/redis-%23DD0031.svg?style=for-the-badge&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)

A high-concurrency event ticketing backend API built for scale. TicketSwift handles user authentication, event browsing (with Redis caching), secure ticket booking, and asynchronous background jobs.

---

## 🎯 Architecture

```mermaid
graph TD
    Client[Client / Web / Mobile] -->|HTTP Requests| API Gateway
    
    subgraph TicketSwift Backend
        API Gateway -->|Auth/Rate Limiting| Router
        Router --> EventService
        Router --> BookingService
        Router --> WebhookService
        
        EventService <-->|Cache Reads| RedisCache[(Redis Cache)]
        EventService <-->|DB Reads/Writes| PostgresDB[(PostgreSQL)]
        
        BookingService <-->|Row-Level Locking| PostgresDB
        
        WebhookService -->|Publish Job| MessageQueue[(Redis / BullMQ)]
        
        MessageQueue --> NotificationWorker
        NotificationWorker -->|Mock Send| EmailService[Email/PDF Provider]
    end
```

## 🚀 Features

- **Concurrency-Safe Bookings**: Uses Pessimistic Locking to ensure tickets are never oversold during high-traffic events.
- **Caching**: Implements a cache-aside pattern with Redis to drastically reduce database load for popular events.
- **Background Workers**: Offloads heavy tasks (like email and PDF generation) to a BullMQ worker queue.
- **Security**: JWT authentication, Role-Based Access Control (RBAC), and API rate limiting.
- **Containerized**: Fully Dockerized for simple deployment and local development.

---

## 🏗️ The Concurrency Solution

One of the hardest problems in ticketing systems is **race conditions**. If an event has 1 ticket left, and 100 users try to buy it at the exact same millisecond, a naive implementation will allow multiple bookings to go through (overselling).

**How TicketSwift solves this:**
TicketSwift uses **Pessimistic Locking** inside a `Serializable` database transaction.

1. When a booking request comes in, the service executes `SELECT * FROM events WHERE id = X FOR UPDATE`.
2. This creates an exclusive row-level lock in PostgreSQL.
3. Any concurrent requests trying to book tickets for the *same* event must wait in a queue until the lock is released.
4. The transaction checks if `available_tickets >= requested_quantity`.
5. It atomically decrements the tickets and creates the booking, then releases the lock.
6. The waiting requests then acquire the lock, see that tickets are sold out, and correctly receive a `409 Conflict` error.

---

## 🛠️ Getting Started

### Prerequisites
- Docker & Docker Compose
- Node.js 20+ (for local development without Docker)

### Run via Docker (Recommended)
This will spin up PostgreSQL, Redis, and the NestJS application container.
```bash
docker-compose up --build
```
The API will be available at `http://localhost:3000`.

### Local Development
```bash
# 1. Start Postgres and Redis only
docker-compose up -d postgres redis

# 2. Install dependencies
npm install

# 3. Setup Database (Migrate & Seed)
npx prisma migrate dev
npm run prisma:seed

# 4. Start NestJS
npm run start:dev
```

---

## 📚 API Documentation

Once the app is running, visit the interactive Swagger documentation:
**[http://localhost:3000/api/docs](http://localhost:3000/api/docs)**

### Key Endpoints
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/api/auth/register` | Register a new user | No |
| `POST` | `/api/auth/login` | Authenticate and get JWT | No |
| `GET`  | `/api/events` | List upcoming events | No |
| `GET`  | `/api/events/:id` | Get event details (Cached) | No |
| `POST` | `/api/events` | Create event | Admin Only |
| `POST` | `/api/bookings` | Book tickets | Yes |
| `GET`  | `/api/bookings` | List user's bookings | Yes |
| `POST` | `/api/webhooks/payment`| Process external payment | No |

---

## 🧪 Testing

The project includes an E2E test specifically designed to prove the concurrency model works. It fires 10 simultaneous booking requests for an event with only 5 tickets, asserting that exactly 5 succeed and 5 fail.

```bash
# Run Unit Tests
npm run test

# Run E2E Concurrency Tests (Requires running DB)
npm run test:e2e
```

## 🗄️ Database Schema

```mermaid
erDiagram
    USERS {
        uuid id PK
        string email
        string password_hash
        enum role
        datetime created_at
    }
    EVENTS {
        uuid id PK
        string title
        datetime date
        int total_tickets
        int available_tickets
        decimal price
        datetime created_at
    }
    BOOKINGS {
        uuid id PK
        uuid user_id FK
        uuid event_id FK
        enum status
        int quantity
        decimal total_price
    }
    
    USERS ||--o{ BOOKINGS : makes
    EVENTS ||--o{ BOOKINGS : has
```
