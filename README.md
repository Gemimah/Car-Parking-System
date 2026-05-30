# Smart Car Parking Management System

Microservices architecture with a **single PostgreSQL database** (`parking_db`) shared by all services.

## Microservices

| Service | Port | Responsibility |
|---------|------|----------------|
| API Gateway | 5000 | Routes all client requests |
| Auth Service | 5001 | Signup, login, OTP, users |
| Parking Service | 5002 | Parking CRUD, space management |
| Entry Service | 5003 | Car entry/exit, billing |
| Report Service | 5004 | Reports |

All services use the **same database**: `parking_db`

## Architecture

```plaintext
React Client (5173)
        |
        v
   API Gateway (5000)
   /    |    \      \
  v     v     v      v
Auth Parking Entry Report
        \    |    /
         v   v   v
      parking_db (PostgreSQL)
```

## Quick Start

### 1. Use your existing database

You already created `parking_db`. All services connect to it:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5433/parking_db"
```

### 2. Install dependencies

```bash
npm run install:all
```

### 3. Configure environment

Copy `.env.example` to `.env` in each folder and use the **same** values for `DATABASE_URL`, `JWT_SECRET`, and `SERVICE_API_KEY`:

```bash
copy packages\database\.env.example packages\database\.env
copy services\gateway\.env.example services\gateway\.env
copy services\auth-service\.env.example services\auth-service\.env
copy services\parking-service\.env.example services\parking-service\.env
copy services\entry-service\.env.example services\entry-service\.env
copy services\report-service\.env.example services\report-service\.env
copy client\.env.example client\.env
```

### 4. Run migration once (single database)

```bash
npm run prisma:migrate
npm run seed
```

### 5. Start everything with concurrently

```bash
npm run dev
```

Or backend only:

```bash
npm run dev:services
```

## Default Admin

```plaintext
Email: admin@parking.rw
Password: Admin@123
```

## URLs

- Frontend: `http://localhost:5173`
- API Gateway: `http://localhost:5000/api`
- Swagger: `http://localhost:5000/api-docs`

## Project Structure

```plaintext
.
├── client/
├── packages/
│   ├── shared/       # JWT, validation, pagination
│   └── database/     # Single Prisma schema + migrations
├── services/
│   ├── gateway/
│   ├── auth-service/
│   ├── parking-service/
│   ├── entry-service/
│   └── report-service/
└── package.json      # concurrently scripts
```

## Why one database?

You requested a single `parking_db` database. All microservices still run as **separate processes** and communicate via HTTP, but they share one PostgreSQL database through the `@parking/database` package. Migrations run **once** from `packages/database`.
