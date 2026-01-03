# Dayflow HR Suite - Complete API Documentation

Base URL: `http://localhost:5000/api` (Development)
Production: Update with your deployed backend URL

## Authentication

All protected routes require JWT token in header:
```
Authorization: Bearer <token>
```

---

## 1. Authentication Endpoints

### POST /auth/signup
Register a new user.

**Request:**
```json
{
  "employeeId": "EMP008",
  "email": "user@example.com",
  "password": "password123",
  "role": "EMPLOYEE" // Optional: EMPLOYEE, HR, ADMIN
}
```

**Response:**
```json
{
  "success": true,
  "message": "Signup successful",
  "data": {
    "user": {
      "id": "...",
      "employeeId": "EMP008",
      "email": "user@example.com",
      "role": "EMPLOYEE",
      "isVerified": false
    }
  }
}
```

### POST /auth/signin
Login user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Signin successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "...",
      "employeeId": "EMP008",
      "email": "user@example.com",
      "role": "EMPLOYEE",
      "profile": {...}
    }
  }
}
```

### GET /auth/verify/:token
Verify email address.

### POST /auth/forgot-password
Request password reset.

**Request:**
```json
{
  "email": "user@example.com"
}
```

---

## 2. Employee Endpoints

### GET /employees
Get all employees (Admin/HR only).

**Query Parameters:**
- `search` - Search by name, email, employeeId
- `department` - Filter by department
- `role` - Filter by role
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)

**Response:**
```json
{
  "success": true,
  "data": {
    "employees": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "totalPages": 3
    }
  }
}
```

### GET /employees/:id
Get employee by ID. Use `/employees/me` for own profile.

### PUT /employees/:id
Update employee profile.

**Request:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "address": "123 Main St",
  "department": "Engineering",
  "designation": "Software Engineer",
  "dateOfJoining": "2024-01-01"
}
```

### POST /employees
Create new employee (Admin only).

**Request:**
```json
{
  "employeeId": "EMP009",
  "email": "new@example.com",
  "password": "password123",
  "firstName": "New",
  "lastName": "Employee",
  "department": "Sales",
  "designation": "Sales Rep"
}
```

---

## 3. Attendance Endpoints

### POST /attendance/checkin
Record check-in time.

**Request:**
```json
{
  "remarks": "Optional remarks"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "userId": "...",
    "date": "2024-01-15",
    "checkinTime": "2024-01-15T09:00:00Z",
    "status": "ABSENT"
  }
}
```

### POST /attendance/checkout
Record check-out time.

**Request:**
```json
{
  "remarks": "Optional remarks"
}
```

### GET /attendance/me
Get own attendance.

**Query Parameters:**
- `date` - Specific date (YYYY-MM-DD)
- `view` - daily, weekly, monthly

**Response:**
```json
{
  "success": true,
  "data": {
    "attendances": [...],
    "summary": {
      "totalDays": 20,
      "present": 18,
      "absent": 1,
      "halfDay": 0,
      "leave": 1,
      "totalHours": 144
    }
  }
}
```

### GET /attendance/all
Get all attendance (Admin/HR only).

**Query Parameters:**
- `dateFrom` - Start date
- `dateTo` - End date
- `userId` - Filter by user
- `department` - Filter by department
- `page`, `limit` - Pagination

---

## 4. Leave Endpoints

### POST /leaves
Apply for leave.

**Request:**
```json
{
  "type": "PAID", // PAID, SICK, UNPAID
  "startDate": "2024-02-01",
  "endDate": "2024-02-03",
  "remarks": "Family vacation"
}
```

### GET /leaves/me
Get own leave requests.

**Query Parameters:**
- `status` - PENDING, APPROVED, REJECTED
- `page`, `limit` - Pagination

### GET /leaves/pending
Get pending leave requests (Admin/HR only).

### PATCH /leaves/:id/approve
Approve leave (Admin/HR only).

**Request:**
```json
{
  "adminComments": "Approved. Enjoy your vacation!"
}
```

### PATCH /leaves/:id/reject
Reject leave (Admin/HR only).

**Request:**
```json
{
  "adminComments": "Cannot approve due to project deadline"
}
```

---

## 5. Payroll Endpoints

### GET /payroll/me
Get own payroll information.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "userId": "...",
    "basicSalary": 60000,
    "hra": 12000,
    "allowances": {
      "transport": 3000,
      "medical": 1500,
      "total": 4500
    },
    "deductions": {
      "pf": 7200,
      "tax": 6000,
      "total": 13200
    },
    "netSalary": 63300
  }
}
```

### GET /payroll/all
Get all payroll (Admin/HR only).

### PUT /payroll/:id
Update payroll (Admin only).

**Request:**
```json
{
  "basicSalary": 65000,
  "hra": 13000,
  "allowances": {
    "transport": 4000,
    "medical": 2000
  },
  "deductions": {
    "pf": 7800,
    "tax": 6500
  }
}
```

---

## 6. Dashboard Endpoints

### GET /dashboard/employee
Get employee dashboard data.

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {...},
    "todayAttendance": {...},
    "attendanceSummary": {
      "present": 18,
      "absent": 1,
      "halfDay": 0,
      "leave": 1,
      "totalDays": 20,
      "totalHours": 144
    },
    "pendingLeaves": 2,
    "recentLeaves": [...],
    "recentAttendance": [...]
  }
}
```

### GET /dashboard/admin
Get admin dashboard data (Admin/HR only).

**Response:**
```json
{
  "success": true,
  "data": {
    "totalEmployees": 50,
    "pendingLeaves": {
      "count": 5,
      "leaves": [...]
    },
    "todaySummary": {
      "present": 45,
      "absent": 3,
      "halfDay": 1,
      "leave": 1,
      "total": 50
    },
    "monthlySummary": {...},
    "recentEmployees": [...]
  }
}
```

### GET /dashboard/reports/attendance
Get attendance report (Admin/HR only).

**Query Parameters:**
- `dateFrom` - Start date
- `dateTo` - End date
- `department` - Filter by department
- `userId` - Filter by user

### GET /dashboard/reports/leaves
Get leave report (Admin/HR only).

**Query Parameters:**
- `dateFrom` - Start date
- `dateTo` - End date
- `status` - Filter by status
- `department` - Filter by department

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error message",
  "error": "ERROR_CODE",
  "data": null
}
```

**Common Status Codes:**
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate entry)
- `500` - Internal Server Error

---

## Role-Based Access

- **EMPLOYEE**: Can access own data, apply leaves, check attendance
- **HR**: Can access employee data, approve leaves, view reports
- **ADMIN**: Full access to all features, can create employees, update payroll

---

## Notes

1. All dates should be in ISO format (YYYY-MM-DD)
2. JWT tokens expire in 7 days (configurable)
3. Email verification required before login (except admin-created users)
4. Leave approval automatically updates attendance records
5. Attendance status calculated automatically based on hours worked

