# Local PostgreSQL Setup Guide - Complete Instructions

This guide will help you set up a **local PostgreSQL database** and get your Dayflow HR Suite project running with all functionality.

## Prerequisites

1. **Node.js 18+** installed
2. **PostgreSQL** installed locally
3. **npm** or **yarn** package manager

## Step 1: Install PostgreSQL (If Not Installed)

### Windows
1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Run the installer
3. **Important**: Remember the password you set for the `postgres` user
4. Make sure to check "Add PostgreSQL to PATH" during installation

### macOS
```bash
brew install postgresql
brew services start postgresql
```

### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

## Step 2: Verify PostgreSQL Installation

Open terminal/command prompt and run:
```bash
psql --version
```

You should see the PostgreSQL version. If not, add PostgreSQL to your PATH.

## Step 3: Setup Backend Database

### Option A: Automated Setup (Recommended)

Navigate to backend directory:
```bash
cd dayflow-backend
```

Run the setup script:
```bash
# Windows (PowerShell)
.\setup-local-db.ps1

# Or use Node.js script (works on all platforms)
npm run setup
```

The script will:
- Check if PostgreSQL is installed
- Ask for your PostgreSQL credentials
- Create the `dayflow` database
- Create `.env` file with correct configuration

### Option B: Manual Setup

1. **Create Database Manually:**
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE dayflow;

# Exit
\q
```

2. **Create `.env` file** in `dayflow-backend` directory:
```env
# Database - Local PostgreSQL
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/dayflow?schema=public"

# JWT
JWT_SECRET="dayflow-hr-suite-super-secret-jwt-key-2024-minimum-32-chars"
JWT_EXPIRES_IN="7d"

# Server
PORT=5000
NODE_ENV=development

# Email Configuration (Optional)
EMAIL_USER=""
EMAIL_PASS=""
EMAIL_FROM="Dayflow HR Suite <noreply@dayflow.com>"

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:5173"
```

**Replace `YOUR_PASSWORD` with your PostgreSQL password!**

## Step 4: Install Dependencies and Initialize Database

```bash
cd dayflow-backend

# Install all dependencies
npm install

# Generate Prisma Client
npm run db:generate

# Create all database tables
npm run db:push

# (Optional) Seed test data
npm run db:seed
```

## Step 5: Start Backend Server

```bash
npm run dev
```

You should see:
```
✅ Database connected successfully
✅ All database tables verified
✅ Database write test passed
💾 Database: PostgreSQL connected
🚀 Server running on http://localhost:5000
```

## Step 6: Setup Frontend

Open a new terminal and navigate to frontend:

```bash
cd dayflow-hr-suite-main
```

1. **Create/Update `.env` file:**
```env
VITE_API_URL=http://localhost:5000/api
```

2. **Install dependencies (if not done):**
```bash
npm install
```

3. **Start frontend:**
```bash
npm start
# or
npm run dev
```

Frontend will run on `http://localhost:5173`

## Step 7: Verify Everything Works

### Test Backend
1. Open browser: http://localhost:5000/health
   - Should show: `{"success": true, "database": "connected"}`

2. Test API:
```bash
# Signup test
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"employeeId":"TEST001","email":"test@test.com","password":"test123456"}'
```

### Test Frontend
1. Open browser: http://localhost:5173
2. Try to sign up or login
3. Use test credentials (if you ran seed):
   - Admin: `admin@dayflow.com` / `admin123`
   - HR: `hr@dayflow.com` / `hr123`
   - Employee: `john.doe@dayflow.com` / `employee123`

### View Database
```bash
cd dayflow-backend
npm run db:studio
```

Opens Prisma Studio at http://localhost:5555 where you can:
- View all tables
- See all data
- Verify data is being saved

## Troubleshooting

### PostgreSQL Connection Error

**Error**: `Can't reach database server`

**Solutions**:
1. Check PostgreSQL is running:
   ```bash
   # Windows
   services.msc (look for PostgreSQL service)
   
   # macOS/Linux
   brew services list
   # or
   sudo systemctl status postgresql
   ```

2. Verify connection string in `.env`:
   - Format: `postgresql://username:password@localhost:5432/dayflow?schema=public`
   - Check username and password are correct
   - Check port (default is 5432)

3. Test connection manually:
   ```bash
   psql -U postgres -d dayflow
   ```

### Database Does Not Exist

**Error**: `database "dayflow" does not exist`

**Solution**:
```bash
psql -U postgres
CREATE DATABASE dayflow;
\q
```

### Tables Not Created

**Error**: `relation does not exist`

**Solution**:
```bash
cd dayflow-backend
npm run db:push
```

### Port Already in Use

**Error**: `Port 5000 already in use`

**Solution**:
1. Change PORT in `.env` to another port (e.g., 5001)
2. Update frontend `.env`: `VITE_API_URL=http://localhost:5001/api`

### Frontend Can't Connect to Backend

**Error**: CORS error or connection refused

**Solutions**:
1. Make sure backend is running on port 5000
2. Check `FRONTEND_URL` in backend `.env` matches frontend URL
3. Check `VITE_API_URL` in frontend `.env` matches backend URL

## Quick Commands Reference

```bash
# Backend
cd dayflow-backend
npm install              # Install dependencies
npm run db:generate      # Generate Prisma Client
npm run db:push          # Create/update tables
npm run db:seed          # Add test data
npm run db:studio        # View database
npm run dev              # Start backend server

# Frontend
cd dayflow-hr-suite-main
npm install              # Install dependencies
npm start                 # Start frontend server
```

## Project Structure

```
dayflow-hr-suite-main/
├── dayflow-hr-suite-main/    # Frontend (React + Vite)
│   ├── src/
│   ├── package.json
│   └── .env                  # VITE_API_URL=http://localhost:5000/api
│
└── dayflow-backend/          # Backend (Node.js + Express)
    ├── src/
    ├── prisma/
    │   └── schema.prisma     # Database schema
    ├── package.json
    └── .env                  # DATABASE_URL=postgresql://...
```

## Test Credentials (After Seeding)

- **Admin**: admin@dayflow.com / admin123
- **HR**: hr@dayflow.com / hr123
- **Employee**: john.doe@dayflow.com / employee123

## Next Steps

1. ✅ PostgreSQL installed and running
2. ✅ Database created
3. ✅ Backend running on port 5000
4. ✅ Frontend running on port 5173
5. ✅ All functionality working

**Your project is now running with local PostgreSQL!** 🎉

## Need Help?

- Check `DATABASE_SETUP.md` for detailed database setup
- Check `API_DOCUMENTATION.md` for API endpoints
- Check `README.md` for general information

