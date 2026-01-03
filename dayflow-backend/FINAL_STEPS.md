# 🎯 Final Setup Steps

## ✅ What's Done:
1. ✅ Dependencies installed
2. ✅ Prisma Client generated  
3. ✅ .env file created (needs password update)
4. ✅ Project structure ready

## ⚠️ Action Required:

### Step 1: Update Backend .env File

Open `dayflow-backend/.env` and replace `YOUR_PASSWORD` with your actual PostgreSQL password.

**Current:**
```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/dayflow?schema=public"
```

**Should be (example):**
```
DATABASE_URL="postgresql://postgres:postgres123@localhost:5432/dayflow?schema=public"
```

### Step 2: Create Database and Tables

After updating .env, run:

```bash
cd dayflow-backend
npx prisma db push
```

This will:
- Create the `dayflow` database (if it doesn't exist)
- Create all tables (users, profiles, salaries, attendances, leaves)

### Step 3: Seed Test Data

```bash
npm run db:seed
```

This creates test users:
- Admin: `admin@dayflow.com` / `admin123`
- HR: `hr@dayflow.com` / `hr123`
- Employee: `john.doe@dayflow.com` / `employee123`

### Step 4: Start Backend Server

```bash
npm run dev
```

Backend will run on: http://localhost:5000

### Step 5: Setup Frontend

**In a NEW terminal:**

```bash
cd dayflow-hr-suite-main
```

Create `.env` file with:
```
VITE_API_URL=http://localhost:5000/api
```

Then:
```bash
npm install  # if not done
npm start
```

Frontend will run on: http://localhost:5173

## 🎉 That's It!

Once both servers are running:
- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:5173
- **Database Studio**: Run `npm run db:studio` in backend folder

All data will be stored in your local PostgreSQL database!

