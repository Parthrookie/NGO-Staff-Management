# NGO Staff Shift & Attendance Management System

A secure backend application designed to help non-profit organizations manage staff shift scheduling, attendance tracking, and overtime calculations, particularly for rural education initiatives.

The system provides RESTful APIs with JWT authentication, role-based access control, request validation, database-level shift conflict prevention, CSRF protection, and idempotency protection against duplicate submissions.

---

## 1. Project Overview

The application helps NGOs organize staff schedules, monitor attendance, and calculate overtime efficiently.

### Main Objectives

- Manage staff, manager, and administrator accounts.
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
| Supertest | API testing library |
| Helmet | HTTP security headers |
| Cookie-parser | Cookie handling |

## 3. Repository Structure

```text
NGO-Staff-Management/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   └── server.ts
│   │
│   ├── tests/
│   ├── screenshots/
│   ├── .env.example
│   ├── jest.config.cjs
│   ├── package.json
│   ├── prisma.config.ts
│   ├── tsconfig.json
│   └── tsconfig.test.json
│
├── docs/
│   └── ngo_staff_management_er_diagram.png
│
├── .gitignore
└── README.md
```

## 4. Installation and Setup

### Prerequisites

- Node.js
- npm
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/Parthrookie/NGO-Staff-Management.git
```

Navigate to the backend directory:

```bash
cd NGO-Staff-Management/backend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the backend directory.

You can use `.env.example` as a reference.

```env
PORT=3000
DATABASE_URL="file:./db.db"
JWT_SECRET="your-secure-secret-of-at-least-32-characters"
NODE_ENV=development
```

Replace the JWT secret with a securely generated secret of at least 32 characters.

**Important:** Never commit your actual `.env` file or production secrets to GitHub.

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

### Step 7: Start the Development Server

```bash
npm run dev
```

The backend server runs at:

```text
http://localhost:3000
```

Health check endpoint:

```text
GET /api/health
```

## 5. User Roles

The application supports three roles:

| Role | Responsibilities |
|---|---|
| ADMIN | Administrative access and system management |
| MANAGER | Staff shift and operational management |
| STAFF | View assigned shifts and manage personal attendance |

Protected endpoints use JWT authentication and role-based authorization.

## 6. Main Features

### Authentication and Authorization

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
- Database-level overlap prevention using SQLite triggers.

### Attendance Management

- Staff clock-in and clock-out.
- Attendance history.
- Attendance records linked to shifts.
- Prevent multiple active attendance records per staff member.
- Monthly attendance filtering.

### Overtime Calculation

- Daily overtime calculation.
- Weekly overtime calculation.
- Configurable overtime thresholds.
- Configurable overtime multiplier.
- Break-time deduction.
- Prevention of double-counting daily overtime in weekly overtime.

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
- Idempotency protection against duplicate submissions.
- Role-based authorization.
- Database constraints and triggers for data integrity.

## 7. API Endpoints

Base URL:

```text
http://localhost:3000/api
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| GET | `/csrf-token` | Generate CSRF token |
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate a user |

### User Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users/me` | Get current authenticated user |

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

First, request a token:

```http
GET /api/csrf-token
```

The server returns a CSRF token and sets the corresponding cookie.

Include the returned token in the `x-csrf-token` request header for subsequent write requests. Preserve the corresponding cookie when making requests.

### Idempotency Protection

Write operations use an `Idempotency-Key` header to prevent duplicate submissions.

Example:

```http
Idempotency-Key: unique-request-key-123
```

The middleware:

- Requires a valid idempotency key.
- Generates a request fingerprint.
- Rejects simultaneous duplicate requests.
- Rejects reuse of a key with a different request payload.
- Stores successful responses for replay.
- Allows unsuccessful requests to be retried.

Idempotency records expire after 24 hours.

### Authentication

Protected endpoints require a JWT:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## 9. Database Design

The application uses six Prisma models:

| Model | Description |
|---|---|
| User | Staff, manager, and administrator accounts |
| ShiftTemplate | Reusable shift schedules |
| Shift | Individual staff shift assignments |
| Attendance | Clock-in and clock-out records |
| OvertimeRule | Overtime configuration |
| IdempotencyKey | Duplicate request protection |

### Database Relationships

- One User can have multiple Shifts.
- One User can have multiple Attendance records.
- One ShiftTemplate can be associated with multiple Shifts.
- One Shift can have an optional Attendance record.

The complete database structure is documented in:

`docs/ngo_staff_management_er_diagram.png`

## 10. Database Migrations and Seed Data

Prisma migrations are maintained in:

```text
backend/prisma/migrations/
```

To apply migrations:

```bash
npx prisma migrate deploy
```

To seed the database:

```bash
npx prisma db seed
```

The seed script creates development accounts, reusable shift templates, and a default overtime rule.

## 11. Testing

The project uses Jest and TypeScript for automated validator unit testing.

Run all tests:

```bash
npm test
```

### Current Test Results

| Test File | Tests |
|---|---:|
| authValidator.test.ts | 8 |
| shiftValidator.test.ts | 14 |
| attendanceValidator.test.ts | 13 |
| overtimeValidator.test.ts | 7 |
| **Total** | **42** |

**Result: All 42 tests passed across 4 test suites.**

The current automated test suites focus on request validation. They do not represent complete API integration or end-to-end test coverage.

A test execution screenshot is available in:

`backend/screenshots/`

## 12. Build and Type Checking

Check TypeScript errors:

```bash
npm run typecheck
```

Create a production build:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

## 13. Default Seed Accounts

The seed script creates the following development accounts:

| Role | Email | Password |
|---|---|---|
| Admin | admin@ngo.org | Admin@12345 |
| Manager | manager@ngo.org | Manager@12345 |
| Staff | staff@ngo.org | Staff@12345 |

**Note:** These are development credentials intended for local testing. Do not use them in production. Change passwords and secure accounts before deployment.

## 14. Future Improvements

- Email and SMS attendance notifications.
- Advanced attendance analytics.
- Frontend dashboard for administrators and staff.
- Automated monthly attendance reports.
- More comprehensive API integration tests.
- Production deployment and monitoring.

## 15. Project Information

| Detail | Description |
|---|---|
| Project | NGO Staff Shift & Attendance Management System |
| Type | Software Development Internship Project |
| Stage | Backend Foundation |
| Architecture | REST API |
| Database | SQLite |
| ORM | Prisma |
| Language | TypeScript |
| Repository | GitHub |

---

Developed as part of a Software Development Internship.