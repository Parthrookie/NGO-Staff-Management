# NGO Staff Shift & Attendance Management System

A backend application designed to help non-profit organizations manage staff shift scheduling, attendance tracking, and overtime calculations.

The system provides secure REST APIs with role-based access control, input validation, shift conflict prevention, CSRF protection, and idempotency to prevent duplicate requests.

## 1. Project Overview

This project helps NGOs manage staff working schedules and attendance records, particularly in rural education environments.

### Main Objectives

- Manage staff and administrator accounts.
- Create and manage staff shifts.
- Prevent overlapping shift assignments.
- Record staff clock-in and clock-out times.
- Track attendance history.
- Calculate daily and weekly overtime.
- Export monthly attendance reports in CSV format.
- Protect write operations against CSRF attacks and duplicate submissions.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| TypeScript | Type-safe development |
| Express.js | REST API framework |
| SQLite | Relational database |
| Prisma ORM | Database management |
| Zod | Request validation |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Jest | Unit testing |
| Supertest | API testing support |
| Helmet | HTTP security headers |

## 3. Project Structure

```text
backend/
│
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   └── server.ts
│
├── tests/
│   ├── authValidator.test.ts
│   ├── shiftValidator.test.ts
│   ├── attendanceValidator.test.ts
│   └── overtimeValidator.test.ts
│
├── .env
├── jest.config.cjs
├── tsconfig.json
├── tsconfig.test.json
├── package.json
└── README.md
```

## 4. Installation and Setup

### Prerequisites

- Node.js
- npm
- Git

### Step 1: Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate into the backend folder:

```bash
cd backend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the backend root directory.

```env
PORT=3000
DATABASE_URL="file:./db.db"
JWT_SECRET="your-secret-key-at-least-32-characters-long"
NODE_ENV="development"
```

Replace the JWT secret with a secure, randomly generated secret.

### Step 4: Generate Prisma Client

```bash
npx prisma generate
```

### Step 5: Apply Database Migrations

```bash
npx prisma migrate deploy
```

### Step 6: Seed Initial Data

```bash
npx prisma db seed
```

### Step 7: Start Development Server

```bash
npm run dev
```

The server runs at:

`http://localhost:3000`

Health check:

`GET /api/health`

## 5. User Roles

The system supports three roles:

| Role | Responsibilities |
|---|---|
| ADMIN | Administrative access and system management |
| MANAGER | Staff shift and operational management |
| STAFF | View assigned shifts and manage personal attendance |

Access to protected endpoints is controlled through JWT authentication and role-based authorization.

## 6. Main Features

### Authentication

- Staff registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Active account verification.
- Role-based access control.

### Shift Management

- Create and assign staff shifts.
- Update and delete shift assignments.
- Reusable shift templates.
- Shift status management.
- Prevent overlapping shifts.
- Validate shift duration and break time.

### Attendance Management

- Staff clock-in and clock-out.
- Attendance history.
- Attendance records linked to shifts.
- Prevent multiple active attendance records.
- Monthly attendance filtering.

### Overtime Calculation

- Daily overtime calculation.
- Weekly overtime calculation.
- Configurable overtime thresholds.
- Configurable overtime multiplier.
- Break-time deduction.

### Monthly Attendance Export

- Export attendance records as CSV.
- Filter reports by month and year.
- Restrict staff exports to their own records.

### Security

- JWT authentication.
- Password hashing.
- Zod request validation.
- Helmet security headers.
- CSRF protection for write operations.
- Idempotency protection against duplicate requests.
- Role-based authorization.
- Database-level shift overlap prevention.

## 7. API Endpoints

Base URL:

`http://localhost:3000/api`

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| GET | `/csrf-token` | Generate CSRF token |
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Login |

### Shift Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/shifts` | Create a shift |
| GET | `/shifts` | Get shifts |
| GET | `/shifts/:id` | Get shift details |
| PATCH | `/shifts/:id` | Update a shift |
| DELETE | `/shifts/:id` | Delete a shift |

### Attendance Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/attendance/clock-in` | Record clock-in |
| POST | `/attendance/clock-out` | Record clock-out |
| GET | `/attendance` | Get attendance history |
| GET | `/attendance/:id` | Get attendance details |
| GET | `/attendance/export/monthly` | Export monthly CSV report |

### Overtime

| Method | Endpoint | Description |
|---|---|---|
| GET | `/overtime/calculate` | Calculate overtime |

### System

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check server health |
| GET | `/db-check` | Check database connection |

## 8. Security and Request Protection

### CSRF Protection

All POST, PUT, PATCH, and DELETE requests require a valid CSRF token.

First, request:

```http
GET /api/csrf-token
```

Use the returned token in the `x-csrf-token` request header for subsequent write requests. Preserve the corresponding CSRF cookie.

### Idempotency Protection

Write operations use an `Idempotency-Key` header to prevent duplicate submissions.

Example:

```http
Idempotency-Key: unique-request-key-123
```

The same key and request payload allow a completed response to be replayed instead of processing the operation again.

### Authentication

Protected endpoints require a JWT:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## 9. Database Models

The application uses six Prisma models:

| Model | Description |
|---|---|
| User | Staff, manager, and administrator accounts |
| ShiftTemplate | Reusable shift schedules |
| Shift | Individual staff shift assignments |
| Attendance | Clock-in and clock-out records |
| OvertimeRule | Overtime configuration |
| IdempotencyKey | Duplicate request protection |

Database relationships are documented in the project's ER diagram.

## 10. Testing

The project uses Jest and TypeScript for automated validation tests.

Run all tests:

```bash
npm test
```

Current test coverage:

| Test File | Tests |
|---|---:|
| authValidator.test.ts | 8 |
| shiftValidator.test.ts | 14 |
| attendanceValidator.test.ts | 13 |
| overtimeValidator.test.ts | 7 |
| **Total** | **42** |

All 42 tests are currently passing.

## 11. Build and Type Checking

Check TypeScript errors:

```bash
npm run typecheck
```

Create production build:

```bash
npm run build
```

Start production server:

```bash
npm start
```

## 12. Default Seed Accounts

The seed script creates the following development accounts:

| Role | Email | Password |
|---|---|---|
| Admin | admin@ngo.org | Admin@12345 |
| Manager | manager@ngo.org | Manager@12345 |
| Staff | staff@ngo.org | Staff@12345 |

**Note:** These are development credentials. Change passwords and secure the accounts before production deployment.

## 13. Future Improvements

- Email and SMS attendance notifications.
- Advanced attendance analytics.
- Frontend dashboard for administrators and staff.
- Automated monthly attendance reports.
- More comprehensive API integration tests.
- Production deployment and monitoring.

## 14. Project Information

**Project:** NGO Staff Shift & Attendance Management System  
**Type:** Backend Development Internship Project  
**Architecture:** REST API  
**Database:** SQLite  
**ORM:** Prisma  
**Language:** TypeScript

---
Developed as part of a Software Development Internship.