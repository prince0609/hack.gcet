# Complete Setup Instructions - Local PostgreSQL

## 📋 Step-by-Step Setup Guide

### Step 1: Install PostgreSQL

**Windows:**
1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Run the installer
3. **IMPORTANT**: 
   - Use default port: `5432`
   - Set password for `postgres` user (remember this!)
   - Check "Add PostgreSQL to PATH" during installation
4. After installation, restart your terminal/command prompt

**Verify Installation:**
```bash
psql --version
```

If you see a version number, PostgreSQL is installed correctly.

### Step 2: Start PostgreSQL Service

**Windows:**
- Open Services (Win + R, type `services.msc`)
- Find "postgresql-x64-XX" service
- Right-click → Start (if not running)

**Or use Command Prompt (as Administrator):**
```bash
net start postgresql-x64-14
# (Replace 14 with your PostgreSQL version)
```

**macOS:**
```bash
brew services start postgresql
```

**Linux:**
```bash
sudo systemctl start postgresql
```

### Step 3: Create Database

Open a new terminal/command prompt and run:

```bash
# Connect to PostgreSQL
psql -U postgres

# Enter your password when prompted
# Then run:
CREATE DATABASE dayflow;

# Verify it was created
\l

# Exit
\q
```

### Step 4: Setup Backend

1. **Navigate to backend directory:**
```bash
cd dayflow-backend
```

2. **Create `.env` file:**
   - Copy `.env.template` to `.env`
   - Or create new `.env` file with this content:
   
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/dayflow?schema=public"
JWT_SECRET="dayflow-hr-suite-super-secret-jwt-key-2024-minimum-32-chars"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"
```

**⚠️ IMPORTANT: Replace `YOUR_PASSWORD` with your actual PostgreSQL password!**

3. **Install dependencies:**
```bash
npm install
```

4. **Generate Prisma Client:**
```bash
npm run db:generate
```

5. **Create database tables:**
```bash
npm run db:push
```

You should see:
```
✅ Database connected successfully
✅ All database tables verified
```

6. **Seed test data (optional but recommended):**
```bash
npm run db:seed
```

This creates:
- Admin user: admin@dayflow.com / admin123
- HR user: hr@dayflow.com / hr123
- 5 Employee users with sample data

### Step 5: Start Backend Server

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

**Keep this terminal open!**

### Step 6: Setup Frontend

Open a **NEW terminal** window:

1. **Navigate to frontend:**
```bash
cd dayflow-hr-suite-main
```

2. **Create `.env` file:**
```env
VITE_API_URL=http://localhost:5000/api
```

3. **Install dependencies (if not done):**
```bash
npm install
```

4. **Start frontend:**
```bash
npm start
# or
npm run dev
```

Frontend will run on `http://localhost:5173`

### Step 7: Test Everything

1. **Test Backend:**
   - Open: http://localhost:5000/health
   - Should show: `{"success": true, "database": "connected"}`

2. **Test Frontend:**
   - Open: http://localhost:5173
   - Try logging in with: `admin@dayflow.com` / `admin123`

3. **View Database:**
   - In backend terminal, run: `npm run db:studio`
   - Opens at http://localhost:5555
   - You can see all tables and data

## 🎯 Quick Commands Summary

### Backend Terminal:
```bash
cd dayflow-backend
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

### Frontend Terminal:
```bash
cd dayflow-hr-suite-main
# Create .env with: VITE_API_URL=http://localhost:5000/api
npm install
npm start
```

## ✅ Verification Checklist

- [ ] PostgreSQL installed and running
- [ ] Database `dayflow` created
- [ ] Backend `.env` file created with correct DATABASE_URL
- [ ] Backend dependencies installed
- [ ] Database tables created (db:push successful)
- [ ] Backend server running on port 5000
- [ ] Frontend `.env` file created with VITE_API_URL
- [ ] Frontend server running on port 5173
- [ ] Can access http://localhost:5000/health
- [ ] Can access http://localhost:5173
- [ ] Can login with test credentials

## 🐛 Troubleshooting

### PostgreSQL Not Found
- Add PostgreSQL to PATH
- Restart terminal after installation
- Check installation location: Usually `C:\Program Files\PostgreSQL\XX\bin`

### Database Connection Error
- Check PostgreSQL service is running
- Verify password in `.env` file
- Test connection: `psql -U postgres -d dayflow`

### Port Already in Use
- Change PORT in backend `.env` to 5001
- Update frontend `.env`: `VITE_API_URL=http://localhost:5001/api`

### Tables Not Created
- Run: `npm run db:push` again
- Check database exists: `psql -U postgres -l`

## 📚 Additional Resources

- `LOCAL_SETUP.md` - Detailed setup guide
- `DATABASE_SETUP.md` - Database-specific guide
- `API_DOCUMENTATION.md` - API endpoints
- `README.md` - General information

## 🎉 You're All Set!

Once both servers are running:
- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:5173
- **Database Studio**: http://localhost:5555 (run `npm run db:studio`)

All data from frontend will be stored in your local PostgreSQL database!

