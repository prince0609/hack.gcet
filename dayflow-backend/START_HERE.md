# 🚀 START HERE - Complete Setup Guide

## Your Project is Ready! Follow These Steps:

### ⚠️ IMPORTANT: Install PostgreSQL First

**PostgreSQL is required before you can run the project.**

#### Install PostgreSQL (Windows):

1. **Download PostgreSQL:**
   - Go to: https://www.postgresql.org/download/windows/
   - Click "Download the installer"
   - Download the latest version (e.g., PostgreSQL 15 or 16)

2. **Install PostgreSQL:**
   - Run the installer
   - **Important settings:**
     - Port: `5432` (default)
     - Password: **Remember this password!** (e.g., `postgres123`)
     - Check ✅ "Add PostgreSQL to PATH"
   - Complete the installation

3. **Verify Installation:**
   - Open a NEW terminal/command prompt
   - Run: `psql --version`
   - You should see the version number

4. **Start PostgreSQL Service:**
   - Press `Win + R`
   - Type: `services.msc`
   - Find "postgresql-x64-XX" service
   - Right-click → Start (if not running)

---

## 📝 Step-by-Step Setup

### Step 1: Create PostgreSQL Database

Open a new terminal and run:

```bash
psql -U postgres
```

Enter your PostgreSQL password when prompted.

Then run these SQL commands:

```sql
CREATE DATABASE dayflow;
\q
```

---

### Step 2: Setup Backend

1. **Navigate to backend folder:**
```bash
cd dayflow-backend
```

2. **Create `.env` file** in `dayflow-backend` folder:

Create a new file named `.env` (no extension) with this content:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/dayflow?schema=public"
JWT_SECRET="dayflow-hr-suite-super-secret-jwt-key-2024-minimum-32-chars"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"
```

**⚠️ Replace `YOUR_PASSWORD` with your actual PostgreSQL password!**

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

You should see: `✅ Database connected successfully`

6. **Add test data (optional):**
```bash
npm run db:seed
```

This creates test users:
- Admin: `admin@dayflow.com` / `admin123`
- HR: `hr@dayflow.com` / `hr123`
- Employee: `john.doe@dayflow.com` / `employee123`

7. **Start backend server:**
```bash
npm run dev
```

**Keep this terminal open!** You should see:
```
✅ Database connected successfully
✅ All database tables verified
🚀 Server running on http://localhost:5000
```

---

### Step 3: Setup Frontend

Open a **NEW terminal** window:

1. **Navigate to frontend:**
```bash
cd dayflow-hr-suite-main
```

2. **Create `.env` file** in `dayflow-hr-suite-main` folder:

Create a new file named `.env` with:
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
```

Frontend will run on: `http://localhost:5173`

---

### Step 4: Test Everything

1. **Backend Health Check:**
   - Open: http://localhost:5000/health
   - Should show: `{"success": true, "database": "connected"}`

2. **Frontend:**
   - Open: http://localhost:5173
   - Try logging in with: `admin@dayflow.com` / `admin123`

3. **View Database:**
   - In backend terminal, press `Ctrl+C` to stop server
   - Run: `npm run db:studio`
   - Opens at http://localhost:5555
   - You can see all tables and data!

---

## 🎯 Quick Reference

### Backend Commands:
```bash
cd dayflow-backend
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

### Frontend Commands:
```bash
cd dayflow-hr-suite-main
npm install
npm start
```

---

## ✅ Checklist

- [ ] PostgreSQL installed
- [ ] PostgreSQL service running
- [ ] Database `dayflow` created
- [ ] Backend `.env` file created with correct password
- [ ] Backend dependencies installed
- [ ] Database tables created
- [ ] Backend running on port 5000
- [ ] Frontend `.env` file created
- [ ] Frontend running on port 5173

---

## 🐛 Common Issues

### "psql is not recognized"
- PostgreSQL not in PATH
- Restart terminal after installation
- Or use full path: `C:\Program Files\PostgreSQL\16\bin\psql.exe`

### "Can't reach database server"
- PostgreSQL service not running
- Start it in Services (services.msc)
- Or: `net start postgresql-x64-16`

### "database does not exist"
- Run: `psql -U postgres`
- Then: `CREATE DATABASE dayflow;`

### "Port 5000 already in use"
- Change PORT in backend `.env` to 5001
- Update frontend `.env`: `VITE_API_URL=http://localhost:5001/api`

---

## 📚 Need More Help?

- See `SETUP_INSTRUCTIONS.md` for detailed guide
- See `LOCAL_SETUP.md` for platform-specific instructions
- See `DATABASE_SETUP.md` for database details

---

## 🎉 Success!

Once both servers are running:
- **Backend API**: http://localhost:5000
- **Frontend App**: http://localhost:5173
- **Database Studio**: http://localhost:5555 (run `npm run db:studio`)

**All data from frontend is stored in your local PostgreSQL database!** 🚀

