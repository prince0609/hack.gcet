# Quick Start - Local PostgreSQL Setup

## 🚀 Fast Setup (5 Minutes)

### Step 1: Install PostgreSQL (If Needed)

**Windows:**
- Download: https://www.postgresql.org/download/windows/
- Install with default settings
- Remember the password you set for `postgres` user

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux:**
```bash
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Step 2: Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE dayflow;

# Exit
\q
```

### Step 3: Setup Backend

```bash
cd dayflow-backend

# Create .env file (replace YOUR_PASSWORD with your PostgreSQL password)
echo 'DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/dayflow?schema=public"
JWT_SECRET="dayflow-hr-suite-super-secret-jwt-key-2024-minimum-32-chars"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"' > .env

# Install and setup
npm install
npm run db:generate
npm run db:push
npm run db:seed

# Start server
npm run dev
```

### Step 4: Setup Frontend

```bash
# In a new terminal
cd dayflow-hr-suite-main

# Create .env file
echo 'VITE_API_URL=http://localhost:5000/api' > .env

# Start frontend
npm start
```

### Step 5: Test

1. Backend: http://localhost:5000/health
2. Frontend: http://localhost:5173
3. Login with: admin@dayflow.com / admin123

**Done!** 🎉

