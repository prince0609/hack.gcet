# 🚀 Complete Setup Guide - Local PostgreSQL Database

## Your Project Structure

```
dayflow-hr-suite-main/
├── dayflow-backend/          ← Backend (Node.js + Express + PostgreSQL)
└── dayflow-hr-suite-main/    ← Frontend (React + Vite)
```

---

## 📋 Prerequisites Checklist

Before starting, make sure you have:

- [ ] **Node.js 18+** installed (check: `node --version`)
- [ ] **PostgreSQL** installed locally
- [ ] **npm** installed (comes with Node.js)

---

## 🔧 Step 1: Install PostgreSQL (If Not Installed)

### Windows Installation:

1. **Download PostgreSQL:**
   - Visit: https://www.postgresql.org/download/windows/
   - Click "Download the installer"
   - Download PostgreSQL 15 or 16

2. **Install PostgreSQL:**
   - Run the installer
   - **Important Settings:**
     - Installation Directory: Default (C:\Program Files\PostgreSQL\16)
     - Data Directory: Default
     - Password: **Set a password** (e.g., `postgres123`) - **REMEMBER THIS!**
     - Port: `5432` (default)
     - Advanced Options: **Check ✅ "Add PostgreSQL to PATH"**
   - Complete installation

3. **Verify Installation:**
   - Open a NEW terminal/command prompt
   - Run: `psql --version`
   - You should see: `psql (PostgreSQL) 16.x`

4. **Start PostgreSQL Service:**
   - Press `Win + R`, type `services.msc`
   - Find "postgresql-x64-16" (or your version)
   - Right-click → Start (if not running)

---

## 🗄️ Step 2: Create PostgreSQL Database

Open a terminal and run:

```bash
psql -U postgres
```

Enter your PostgreSQL password when prompted.

Then run:

```sql
CREATE DATABASE dayflow;
\l
\q
```

The `\l` command lists all databases - you should see `dayflow` in the list.

---

## ⚙️ Step 3: Setup Backend

### 3.1 Navigate to Backend

```bash
cd dayflow-backend
```

### 3.2 Create `.env` File

Create a new file named `.env` in the `dayflow-backend` folder with this content:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/dayflow?schema=public"
JWT_SECRET="dayflow-hr-suite-super-secret-jwt-key-2024-minimum-32-chars"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"
```

**⚠️ CRITICAL: Replace `YOUR_PASSWORD` with your actual PostgreSQL password!**

### 3.3 Install Dependencies

```bash
npm install
```

This will install all required packages (takes 2-3 minutes).

### 3.4 Generate Prisma Client

```bash
npm run db:generate
```

### 3.5 Create Database Tables

```bash
npm run db:push
```

You should see:
```
✅ Database connected successfully
✅ All database tables verified
```

### 3.6 Seed Test Data (Optional but Recommended)

```bash
npm run db:seed
```

This creates test users:
- **Admin**: `admin@dayflow.com` / `admin123`
- **HR**: `hr@dayflow.com` / `hr123`
- **Employee**: `john.doe@dayflow.com` / `employee123`

### 3.7 Start Backend Server

```bash
npm run dev
```

**Keep this terminal open!** You should see:

```
✅ Database connected successfully
✅ All database tables verified
✅ Database write test passed
💾 Database: PostgreSQL connected
🚀 Server running on http://localhost:5000
📊 Health check: http://localhost:5000/health
🔗 API Base URL: http://localhost:5000/api
```

---

## 🎨 Step 4: Setup Frontend

Open a **NEW terminal window** (keep backend running):

### 4.1 Navigate to Frontend

```bash
cd dayflow-hr-suite-main
```

### 4.2 Create `.env` File

Create a new file named `.env` in the `dayflow-hr-suite-main` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4.3 Install Dependencies (If Not Done)

```bash
npm install
```

### 4.4 Start Frontend Server

```bash
npm start
# or
npm run dev
```

Frontend will run on: **http://localhost:5173**

---

## ✅ Step 5: Verify Everything Works

### 5.1 Test Backend

1. Open browser: http://localhost:5000/health
2. Should show: `{"success": true, "database": "connected"}`

### 5.2 Test Frontend

1. Open browser: http://localhost:5173
2. You should see the login page
3. Try logging in with: `admin@dayflow.com` / `admin123`

### 5.3 View Database

1. In backend terminal, press `Ctrl+C` to stop server
2. Run: `npm run db:studio`
3. Opens at: http://localhost:5555
4. You can see all tables and data!

---

## 🎯 Quick Command Reference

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
npm install
npm start
```

### Database Studio:
```bash
cd dayflow-backend
npm run db:studio
```

---

## 🐛 Troubleshooting

### Issue: "psql is not recognized"

**Solution:**
- PostgreSQL not in PATH
- Restart terminal after installation
- Or add to PATH manually:
  - `C:\Program Files\PostgreSQL\16\bin`

### Issue: "Can't reach database server"

**Solution:**
- PostgreSQL service not running
- Start it: `net start postgresql-x64-16`
- Or in Services (services.msc)

### Issue: "database does not exist"

**Solution:**
```bash
psql -U postgres
CREATE DATABASE dayflow;
\q
```

### Issue: "Port 5000 already in use"

**Solution:**
1. Change PORT in backend `.env` to `5001`
2. Update frontend `.env`: `VITE_API_URL=http://localhost:5001/api`

### Issue: "Password authentication failed"

**Solution:**
- Check password in `.env` file
- Make sure it matches your PostgreSQL password
- Test: `psql -U postgres -d dayflow`

---

## 📁 File Locations Summary

### Backend `.env` file:
```
dayflow-backend/.env
```

### Frontend `.env` file:
```
dayflow-hr-suite-main/.env
```

---

## 🎉 Success Indicators

When everything is working:

✅ Backend shows: `💾 Database: PostgreSQL connected`
✅ Backend health check: http://localhost:5000/health returns success
✅ Frontend loads at: http://localhost:5173
✅ Can login with test credentials
✅ Database Studio shows tables with data

---

## 📚 Additional Documentation

- `dayflow-backend/START_HERE.md` - Quick start guide
- `dayflow-backend/SETUP_INSTRUCTIONS.md` - Detailed instructions
- `dayflow-backend/API_DOCUMENTATION.md` - API endpoints
- `dayflow-backend/DATABASE_SETUP.md` - Database details

---

## 🚀 You're All Set!

Once both servers are running:

- **Backend API**: http://localhost:5000
- **Frontend App**: http://localhost:5173
- **Database Studio**: http://localhost:5555

**All data from frontend is permanently stored in your local PostgreSQL database!** 🎉

---

## Need Help?

1. Check all `.env` files are created correctly
2. Verify PostgreSQL service is running
3. Check both terminals show no errors
4. Review troubleshooting section above

**Happy coding!** 🚀

