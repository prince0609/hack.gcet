# Quick Setup Guide

## Step-by-Step Setup

### 1. Install Dependencies
```bash
cd dayflow-backend
npm install
```

### 2. Setup PostgreSQL Database

**Option 1: Local PostgreSQL**
```bash
# Create database
createdb dayflow

# Or using psql
psql -U postgres
CREATE DATABASE dayflow;
```

**Option 2: Cloud Database (Recommended)**
- Go to https://supabase.com or https://neon.tech
- Create a free PostgreSQL database
- Copy the connection string

### 3. Configure Environment

Create `.env` file:
```bash
cp .env.example .env
```

Edit `.env` and add:
- Your PostgreSQL `DATABASE_URL`
- A strong `JWT_SECRET` (min 32 characters)
- Gmail credentials for email (optional for now)

### 4. Initialize Database

```bash
# Generate Prisma Client
npm run db:generate

# Create tables
npm run db:push

# (Optional) Seed test data
npm run db:seed
```

### 5. Start Server

```bash
npm run dev
```

Server runs on `http://localhost:5000`

### 6. Test API

```bash
# Health check
curl http://localhost:5000/health

# Signup (if seeded, use existing credentials)
curl -X POST http://localhost:5000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@dayflow.com","password":"admin123"}'
```

## Frontend Integration

1. Update frontend `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

2. Update frontend API client to use the backend URL

3. Test login with seeded credentials

## Troubleshooting

**Database connection error:**
- Check DATABASE_URL in .env
- Ensure PostgreSQL is running
- Verify credentials

**Port already in use:**
- Change PORT in .env
- Or kill process using port 5000

**Prisma errors:**
- Run `npm run db:generate` again
- Check DATABASE_URL format

## Next Steps

1. ✅ Backend is ready
2. Connect frontend to backend API
3. Test all features
4. Deploy to production

