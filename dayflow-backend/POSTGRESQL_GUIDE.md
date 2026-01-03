# PostgreSQL Database Implementation - Complete Guide

## ✅ PostgreSQL is Properly Configured

Your backend is **fully configured** to use PostgreSQL database. All data from the frontend will be **permanently stored** in PostgreSQL.

## Database Configuration

### 1. Prisma Schema (PostgreSQL)
- ✅ Configured for PostgreSQL (`provider = "postgresql"`)
- ✅ All tables use PostgreSQL data types
- ✅ Foreign keys and relationships properly defined
- ✅ Indexes for performance optimization
- ✅ Unique constraints to prevent duplicates

### 2. Database Connection
- ✅ Singleton Prisma Client (reuses connection)
- ✅ Connection pooling (automatic with Prisma)
- ✅ Connection verification on server startup
- ✅ Graceful shutdown handling

### 3. Data Persistence
- ✅ All CREATE operations → Saved to PostgreSQL
- ✅ All UPDATE operations → Updated in PostgreSQL
- ✅ All DELETE operations → Removed from PostgreSQL
- ✅ Transactions for data integrity

## How Data is Stored

### When Frontend Sends Data:

1. **User Registration** (`POST /api/auth/signup`)
   ```
   Frontend → Backend → PostgreSQL
   - Creates record in `users` table
   - Creates record in `profiles` table
   - Data is permanently stored
   ```

2. **Profile Update** (`PUT /api/employees/:id`)
   ```
   Frontend → Backend → PostgreSQL
   - Updates `profiles` table
   - Changes are saved immediately
   ```

3. **Check-in** (`POST /api/attendance/checkin`)
   ```
   Frontend → Backend → PostgreSQL
   - Creates/updates record in `attendances` table
   - Timestamp stored in database
   ```

4. **Leave Application** (`POST /api/leaves`)
   ```
   Frontend → Backend → PostgreSQL
   - Creates record in `leaves` table
   - Status: PENDING
   ```

5. **Leave Approval** (`PATCH /api/leaves/:id/approve`)
   ```
   Frontend → Backend → PostgreSQL
   - Updates `leaves` table (status: APPROVED)
   - Updates `attendances` table (status: LEAVE)
   - Both changes saved in database
   ```

6. **Payroll Update** (`PUT /api/payroll/:id`)
   ```
   Frontend → Backend → PostgreSQL
   - Updates `salaries` table
   - Calculates net salary
   - All data saved
   ```

## Database Tables Structure

### `users` Table
```sql
- id (UUID, Primary Key)
- employee_id (String, Unique)
- email (String, Unique)
- password_hash (String)
- role (Enum: EMPLOYEE, HR, ADMIN)
- is_verified (Boolean)
- created_at, updated_at (Timestamps)
```

### `profiles` Table
```sql
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key → users.id)
- first_name, last_name (String)
- phone, address (String)
- department, designation (String)
- date_of_joining (Date)
- profile_picture (String, URL)
```

### `salaries` Table
```sql
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key → users.id)
- basic_salary (Float)
- hra (Float)
- allowances (JSON)
- deductions (JSON)
- net_salary (Float)
```

### `attendances` Table
```sql
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key → users.id)
- date (Date)
- checkin_time (Timestamp)
- checkout_time (Timestamp)
- status (Enum: PRESENT, ABSENT, HALF_DAY, LEAVE)
- total_hours (Float)
- UNIQUE(user_id, date)
```

### `leaves` Table
```sql
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key → users.id)
- type (Enum: PAID, SICK, UNPAID)
- start_date, end_date (Date)
- status (Enum: PENDING, APPROVED, REJECTED)
- admin_comments (String)
- approved_by_id (UUID, Foreign Key → users.id)
```

## Verification Steps

### Step 1: Check Database Connection
```bash
cd dayflow-backend
npm run dev
```

You should see:
```
✅ Database connected successfully
✅ All database tables verified
✅ Database write test passed
💾 Database: PostgreSQL connected
```

### Step 2: Verify Tables Created
```bash
npm run db:studio
```

Opens browser at http://localhost:5555
- You can see all tables
- View all data
- Verify data is being stored

### Step 3: Test Data Storage

1. **Create a user via API:**
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"employeeId":"TEST001","email":"test@test.com","password":"test123456"}'
```

2. **Check in Prisma Studio:**
   - Open `npm run db:studio`
   - Go to `users` table
   - You should see the new user

3. **Check-in:**
```bash
# Login first
TOKEN=$(curl -X POST http://localhost:5000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123456"}' \
  | jq -r '.data.token')

# Check-in
curl -X POST http://localhost:5000/api/attendance/checkin \
  -H "Authorization: Bearer $TOKEN"
```

4. **Verify in database:**
   - Open Prisma Studio
   - Check `attendances` table
   - See today's record with check-in time

## Data Integrity Features

✅ **Foreign Key Constraints**
- Profile cannot exist without User
- Attendance cannot exist without User
- Leave cannot exist without User
- Cascade delete (delete user → delete all related data)

✅ **Unique Constraints**
- One email per user
- One employee ID per user
- One attendance record per user per day
- Prevents duplicate data

✅ **Data Validation**
- Zod schemas validate input before database
- TypeScript types ensure type safety
- Prisma validates data types

✅ **Transactions**
- Multiple operations can be atomic
- Rollback on errors
- Data consistency guaranteed

## Database Operations Logging

In development mode, Prisma logs all database queries:
```
prisma:query SELECT * FROM "users" WHERE "email" = $1 LIMIT $2
prisma:query INSERT INTO "users" ...
prisma:query UPDATE "profiles" SET ...
```

This helps verify data is being saved correctly.

## Production Considerations

### Connection Pooling
Prisma automatically handles connection pooling:
- Reuses database connections
- Efficient resource usage
- Handles concurrent requests

### Performance
- Indexes on frequently queried fields
- Optimized queries with Prisma
- Efficient joins with relations

### Backup
- Set up regular PostgreSQL backups
- Use cloud provider backup features
- Test restore procedures

## Troubleshooting

### Data Not Saving?
1. Check database connection: `npm run dev` (should show ✅)
2. Check Prisma Studio: `npm run db:studio` (view data)
3. Check server logs for errors
4. Verify DATABASE_URL in `.env`

### Connection Errors?
1. Verify PostgreSQL is running
2. Check DATABASE_URL format
3. Test connection: `psql -U user -d dayflow`
4. Check firewall/network settings

### Tables Missing?
1. Run: `npm run db:push`
2. Verify schema.prisma is correct
3. Check database permissions

## Summary

✅ **PostgreSQL is fully configured**
✅ **All data operations use PostgreSQL**
✅ **Data is permanently stored**
✅ **Frontend → Backend → PostgreSQL pipeline works**
✅ **Data integrity enforced**
✅ **Connection pooling enabled**
✅ **Error handling implemented**

**Your backend is production-ready with PostgreSQL!** 🎉

