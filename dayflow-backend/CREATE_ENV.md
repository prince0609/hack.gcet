# ⚠️ IMPORTANT: Create .env File

Before running the database setup, you need to create a `.env` file in the `dayflow-backend` folder.

## Steps:

1. **Create a file named `.env`** (no extension) in the `dayflow-backend` folder

2. **Add this content** (replace `YOUR_PASSWORD` with your actual PostgreSQL password):

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/dayflow?schema=public"
JWT_SECRET="dayflow-hr-suite-super-secret-jwt-key-2024-minimum-32-chars"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"
```

3. **Replace `YOUR_PASSWORD`** with the password you set when installing PostgreSQL

4. **Save the file**

After creating the `.env` file, the setup will continue automatically.

