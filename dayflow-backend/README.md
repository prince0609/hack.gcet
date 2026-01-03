# Dayflow HR Suite - Backend API

Complete backend implementation for Dayflow HR Suite with PostgreSQL, Prisma ORM, Express.js, and JWT authentication.

## Features

✅ **Authentication & Authorization**
- User signup with email verification
- JWT-based authentication
- Role-based access control (Employee, HR, Admin)
- Password reset functionality

✅ **Employee Management**
- CRUD operations for employee profiles
- Search and filter employees
- Department and role management

✅ **Attendance Management**
- Check-in/Check-out tracking
- Automatic status calculation (Present, Half-day, Absent, Leave)
- Daily, weekly, and monthly attendance views
- Admin attendance reports

✅ **Leave Management**
- Apply for leave (Paid, Sick, Unpaid)
- Admin approval/rejection workflow
- Automatic attendance update on approval
- Email notifications

✅ **Payroll Management**
- Salary structure management
- Allowances and deductions
- Net salary calculation
- Employee and admin views

✅ **Dashboard & Reports**
- Role-based dashboards (Employee/Admin)
- Attendance reports
- Leave analytics
- Real-time statistics

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT
- **Validation**: Zod
- **Email**: Nodemailer
- **Language**: TypeScript

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database (local or cloud)
- npm or yarn package manager

## Setup Instructions

### 1. Install Dependencies

```bash
cd dayflow-backend
npm install
```

### 2. Database Setup

#### Option A: Local PostgreSQL
1. Create a PostgreSQL database:
```sql
CREATE DATABASE dayflow;
```

2. Update `.env` with your database URL:
```
DATABASE_URL="postgresql://username:password@localhost:5432/dayflow?schema=public"
```

#### Option B: Cloud Database (Recommended)
- **Supabase**: Free PostgreSQL tier
- **Neon**: Serverless PostgreSQL
- **Railway**: Managed PostgreSQL

Get connection string and add to `.env`

### 3. Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://user:password@host:5432/dayflow?schema=public"

# JWT
JWT_SECRET="your-super-secret-jwt-key-minimum-32-characters-long-for-security"
JWT_EXPIRES_IN="7d"

# Server
PORT=5000
NODE_ENV=development

# Email Configuration (Gmail example)
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-app-password"
EMAIL_FROM="Dayflow HR Suite <your-email@gmail.com>"

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:5173"
```

**Gmail Setup:**
1. Enable 2-factor authentication
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use App Password in `EMAIL_PASS`

### 4. Database Migration

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# (Optional) Open Prisma Studio to view data
npm run db:studio
```

### 5. Seed Database (Optional)

Create test data with sample users:

```bash
npm run db:seed
```

**Test Credentials:**
- Admin: `admin@dayflow.com` / `admin123`
- HR: `hr@dayflow.com` / `hr123`
- Employee: `john.doe@dayflow.com` / `employee123`

### 6. Start Development Server

```bash
npm run dev
```

Server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/signin` - Login
- `GET /api/auth/verify/:token` - Verify email
- `POST /api/auth/forgot-password` - Request password reset

### Employees
- `GET /api/employees` - List all (Admin/HR)
- `GET /api/employees/:id` - Get employee (or `/me` for own)
- `PUT /api/employees/:id` - Update employee
- `POST /api/employees` - Create employee (Admin)

### Attendance
- `POST /api/attendance/checkin` - Check in
- `POST /api/attendance/checkout` - Check out
- `GET /api/attendance/me?date=YYYY-MM-DD&view=weekly` - Get own attendance
- `GET /api/attendance/all` - Get all attendance (Admin/HR)

### Leaves
- `POST /api/leaves` - Apply for leave
- `GET /api/leaves/me` - Get own leaves
- `GET /api/leaves/pending` - Get pending leaves (Admin/HR)
- `PATCH /api/leaves/:id/approve` - Approve leave (Admin/HR)
- `PATCH /api/leaves/:id/reject` - Reject leave (Admin/HR)

### Payroll
- `GET /api/payroll/me` - Get own payroll
- `GET /api/payroll/all` - Get all payroll (Admin/HR)
- `PUT /api/payroll/:id` - Update payroll (Admin)

### Dashboard
- `GET /api/dashboard/employee` - Employee dashboard
- `GET /api/dashboard/admin` - Admin dashboard
- `GET /api/dashboard/reports/attendance` - Attendance report
- `GET /api/dashboard/reports/leaves` - Leave report

## Authentication

All protected routes require JWT token in Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Frontend Integration

Update your frontend API base URL:

```typescript
// src/lib/api.ts
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Add JWT interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

## Project Structure

```
dayflow-backend/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Seed data
├── src/
│   ├── controllers/       # Business logic
│   ├── middleware/        # Auth, role check, error handling
│   ├── routes/           # API routes
│   ├── services/         # Email service
│   ├── utils/            # Helpers (JWT, bcrypt, validation)
│   └── server.ts         # Express app
├── .env                  # Environment variables
├── package.json
└── tsconfig.json
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:push` - Push schema to database
- `npm run db:generate` - Generate Prisma Client
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed database

## Deployment

### Backend (Railway/Render)

1. Push code to GitHub
2. Connect to Railway/Render
3. Add environment variables
4. Deploy

### Database

Use managed PostgreSQL:
- Supabase (free tier)
- Neon (serverless)
- Railway (included)

## Error Handling

All errors follow standard format:

```json
{
  "success": false,
  "message": "Error message",
  "error": "ERROR_CODE",
  "data": null
}
```

## Security Features

- ✅ Password hashing (bcrypt, 12 rounds)
- ✅ JWT token authentication
- ✅ Role-based access control
- ✅ CORS protection
- ✅ Helmet security headers
- ✅ Input validation (Zod)
- ✅ SQL injection protection (Prisma)

## License

ISC

## Support

For issues or questions, please open an issue on GitHub.

