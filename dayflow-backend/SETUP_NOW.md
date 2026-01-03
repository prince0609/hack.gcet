# 🚀 Quick Setup - Do This Now

## Step 1: Create .env File

**In the `dayflow-backend` folder, create a file named `.env` with this content:**

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/dayflow?schema=public"
JWT_SECRET="dayflow-hr-suite-super-secret-jwt-key-2024-minimum-32-chars"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"
```

**⚠️ Replace `YOUR_PASSWORD` with your PostgreSQL password!**

## Step 2: Run These Commands

After creating `.env`, run these commands in the `dayflow-backend` folder:

```bash
# Create database and tables
npx prisma db push

# Seed test data
npm run db:seed

# Start backend
npm run dev
```

## Step 3: Setup Frontend

In a NEW terminal, go to `dayflow-hr-suite-main` folder:

```bash
# Create .env file with:
# VITE_API_URL=http://localhost:5000/api

npm start
```

## That's It! 🎉

Both servers will be running and connected to your local PostgreSQL database!

