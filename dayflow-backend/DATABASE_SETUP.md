# PostgreSQL Database Setup Guide

This guide ensures your PostgreSQL database is properly configured and all data from the frontend is correctly stored and updated.

## ✅ Database Requirements

- **PostgreSQL 12+** (recommended: PostgreSQL 14 or higher)
- Database must be accessible (local or cloud)
- Proper connection string format

## Step 1: Choose Your Database Option

### Option A: Local PostgreSQL (Development)

1. **Install PostgreSQL** (if not installed):
   - Windows: Download from https://www.postgresql.org/download/windows/
   - Mac: `brew install postgresql`
   - Linux: `sudo apt-get install postgresql`

2. **Start PostgreSQL service**:
   ```bash
   # Windows (run as Administrator)
   net start postgresql-x64-14
   
   # Mac/Linux
   sudo service postgresql start
   # or
   brew services start postgresql
   ```

3. **Create database**:
   ```bash
   # Connect to PostgreSQL
   psql -U postgres
   
   # Create database
   CREATE DATABASE dayflow;
   
   # Create user (optional)
   CREATE USER dayflow_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE dayflow TO dayflow_user;
   ```

4. **Update .env**:
   ```env
   DATABASE_URL="postgresql://postgres:your_password@localhost:5432/dayflow?schema=public"
   ```

### Option B: Cloud PostgreSQL (Recommended for Production)

#### Supabase (Free Tier)
1. Go to https://supabase.com
2. Create a new project
3. Go to Settings → Database
4. Copy the connection string
5. Update `.env`:
   ```env
   DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
   ```

#### Neon (Serverless PostgreSQL)
1. Go to https://neon.tech
2. Create a new project
3. Copy the connection string
4. Update `.env`:
   ```env
   DATABASE_URL="postgresql://user:password@ep-xxx.region.aws.neon.tech/neondb?sslmode=require"
   ```

#### Railway
1. Go to https://railway.app
2. Create new project → Add PostgreSQL
3. Copy the connection string
4. Update `.env`

## Step 2: Verify Database Connection

1. **Check your `.env` file**:
   ```env
   DATABASE_URL="postgresql://username:password@host:5432/dayflow?schema=public"
   ```

2. **Test connection**:
   ```bash
   cd dayflow-backend
   npm run db:push
   ```

   If successful, you'll see:
   ```
   ✅ Database connected successfully
   ✅ All database tables verified
   ```

## Step 3: Create Database Tables

Run Prisma migrations to create all tables:

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database (creates all tables)
npm run db:push
```

This will create:
- ✅ `users` table (authentication, roles)
- ✅ `profiles` table (employee details)
- ✅ `salaries` table (payroll information)
- ✅ `attendances` table (check-in/out records)
- ✅ `leaves` table (leave requests)

## Step 4: Verify Tables Created

```bash
# Open Prisma Studio (visual database browser)
npm run db:studio
```

This opens http://localhost:5555 where you can:
- View all tables
- See data in real-time
- Manually edit records (for testing)

## Step 5: Seed Test Data (Optional)

```bash
npm run db:seed
```

This creates:
- 1 Admin user (admin@dayflow.com / admin123)
- 1 HR user (hr@dayflow.com / hr123)
- 5 Employee users with sample data
- Sample attendance records
- Sample leave requests

## Step 6: Verify Data Storage

### Test 1: Create User via API
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "employeeId": "TEST001",
    "email": "test@example.com",
    "password": "test123456"
  }'
```

**Verify in database:**
```bash
npm run db:studio
# Check users table - you should see the new user
```

### Test 2: Check-in via API
```bash
# First login to get token
TOKEN=$(curl -X POST http://localhost:5000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123456"}' \
  | jq -r '.data.token')

# Check-in
curl -X POST http://localhost:5000/api/attendance/checkin \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"
```

**Verify in database:**
- Open Prisma Studio
- Check `attendances` table
- You should see today's check-in record

## Database Schema Overview

### Users Table
Stores authentication and user information:
- `id` (UUID) - Primary key
- `employee_id` (String) - Unique employee ID
- `email` (String) - Unique email
- `password_hash` (String) - Hashed password
- `role` (Enum) - EMPLOYEE, HR, ADMIN
- `is_verified` (Boolean) - Email verification status

### Profiles Table
Stores employee profile details:
- `user_id` (UUID) - Foreign key to users
- `first_name`, `last_name` (String)
- `phone`, `address` (String)
- `department`, `designation` (String)
- `date_of_joining` (Date)

### Salaries Table
Stores payroll information:
- `user_id` (UUID) - Foreign key to users
- `basic_salary` (Float)
- `hra` (Float)
- `allowances` (JSON) - {transport: 5000, medical: 2000, total: 7000}
- `deductions` (JSON) - {pf: 1200, tax: 500, total: 1700}
- `net_salary` (Float) - Calculated automatically

### Attendances Table
Stores attendance records:
- `user_id` (UUID) - Foreign key to users
- `date` (Date) - Unique per user per date
- `checkin_time` (Timestamp)
- `checkout_time` (Timestamp)
- `status` (Enum) - PRESENT, ABSENT, HALF_DAY, LEAVE
- `total_hours` (Float) - Calculated automatically

### Leaves Table
Stores leave requests:
- `user_id` (UUID) - Foreign key to users
- `type` (Enum) - PAID, SICK, UNPAID
- `start_date`, `end_date` (Date)
- `status` (Enum) - PENDING, APPROVED, REJECTED
- `admin_comments` (String)

## Data Persistence Guarantee

✅ **All frontend operations are saved to PostgreSQL:**

1. **User Registration** → Saved to `users` + `profiles` tables
2. **Profile Update** → Updated in `profiles` table
3. **Check-in/Check-out** → Saved to `attendances` table
4. **Leave Application** → Saved to `leaves` table
5. **Leave Approval** → Updated in `leaves` + `attendances` tables
6. **Payroll Update** → Updated in `salaries` table

## Troubleshooting

### Error: "Can't reach database server"
- Check PostgreSQL is running: `pg_isready`
- Verify DATABASE_URL in `.env`
- Check firewall/network settings

### Error: "relation does not exist"
- Run: `npm run db:push`
- Verify schema.prisma is correct

### Error: "password authentication failed"
- Check username/password in DATABASE_URL
- Reset PostgreSQL password if needed

### Error: "database does not exist"
- Create database: `CREATE DATABASE dayflow;`
- Or use existing database name in DATABASE_URL

## Production Checklist

Before deploying:
- [ ] Database is accessible from production server
- [ ] DATABASE_URL is set in production environment
- [ ] Database has proper backups configured
- [ ] Connection pooling is enabled (Prisma handles this)
- [ ] SSL is enabled for cloud databases

## Monitoring Database

### View Real-time Data
```bash
npm run db:studio
```

### Check Database Size
```sql
SELECT pg_size_pretty(pg_database_size('dayflow'));
```

### View All Tables
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
```

## Next Steps

1. ✅ Database is configured
2. ✅ Tables are created
3. ✅ Test data is seeded (optional)
4. ✅ Backend server is running
5. ✅ Frontend can now connect and store data

**All data from frontend will be permanently stored in PostgreSQL database!** 🎉

