# Smart Car Parking Management System

Smart Car Parking Management System is a full-stack RESTful application for XWZ LTD parking operations. It uses a modular microservice-inspired structure so authentication, users, parking, entries, and reports are separated into feature modules while remaining simple to run as one Express application.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Axios, React Router
- Backend: Node.js, Express.js, Prisma ORM
- Database: PostgreSQL
- Auth: JWT, OTP email verification, bcrypt password hashing
- Docs and security: Swagger UI, Helmet, CORS, rate limiting, Morgan

## Project Structure

```plaintext
.
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       └── services/
├── server/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   └── src/
│       ├── auth/
│       ├── users/
│       ├── parking/
│       ├── entries/
│       ├── reports/
│       ├── middleware/
│       ├── config/
│       ├── utils/
│       └── docs/
└── README.md
```

## Architecture

```plaintext
React Client
    |
    | Axios + JWT Bearer Token
    v
Express REST API
    ├── Auth Module
    ├── Users Module
    ├── Parking Module
    ├── Entry/Exit Module
    └── Reports Module
    |
    v
Prisma ORM
    |
    v
PostgreSQL
```

## Database Model

```plaintext
User 1 ---- * CarEntry * ---- 1 Parking

User
- id, firstName, lastName, email, password, role, verified, otpCode, otpExpiry

Parking
- id, code, parkingName, availableSpaces, totalSpaces, location, feePerHour

CarEntry
- id, plateNumber, entryDateTime, exitDateTime, chargedAmount, status, userId, parkingId
```

## Backend Setup

1. Install dependencies:

```bash
cd server
npm install
```

2. Create the environment file:

```bash
copy .env.example .env
```

3. Update `DATABASE_URL`, `JWT_SECRET`, and email credentials in `server/.env`.

4. Run Prisma migration and seed the admin user:

```bash
npx prisma migrate dev --name init
npm run seed
```

5. Start the backend:

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

Swagger documentation is available at `http://localhost:5000/api-docs`.

Default seeded admin credentials:

```plaintext
Email: admin@parking.rw
Password: Admin@123
```

You can override them with `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`.

## Frontend Setup

1. Install dependencies:

```bash
cd client
npm install
```

2. Create the environment file:

```bash
copy .env.example .env
```

3. Start the frontend:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Main API Endpoints

### Auth

- `POST /api/auth/signup`
- `POST /api/auth/verify-otp`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Parking

- `POST /api/parking`
- `GET /api/parking`
- `GET /api/parking/:id`
- `PUT /api/parking/:id`
- `DELETE /api/parking/:id`

### Entries

- `GET /api/entries`
- `POST /api/entries/in`
- `PUT /api/entries/out/:id`

### Reports

- `GET /api/reports/outgoing?startDate=2026-05-01&endDate=2026-05-30`
- `GET /api/reports/entered?startDate=2026-05-01&endDate=2026-05-30`

## Billing Logic

When a car exits, the backend calculates:

```plaintext
Total Amount = Hours Parked x Fee Per Hour
```

The system rounds parking duration up to the next full hour and charges at least one hour. On car entry, available spaces decrease by one. On car exit, available spaces increase by one.

## Security Features

- Passwords are hashed using bcrypt.
- JWT protects private routes.
- Admin-only actions use role-based authorization.
- OTP verification is required before login.
- Helmet secures HTTP headers.
- CORS allows frontend/backend communication.
- Rate limiting reduces brute-force risk.
- express-validator validates request payloads.

## User Roles

- Admin: manage parking, view users, generate reports, monitor entries and revenue.
- Attendant: view parking availability, register car entry, register car exit, generate tickets and bills.

## Notes

- Signup creates attendant accounts only. Admin users should be created through the seed script or database administration.
- If email credentials are not configured, OTP codes are printed in the backend console for local development.
- Pagination is supported with `page` and `limit` query parameters.
