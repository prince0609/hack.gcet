import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { errorHandler } from './middleware/errorHandler';
import { testDatabaseConnection, disconnectDatabase, prisma } from './utils/database';
import { verifyDatabaseSchema, testDatabaseWrite } from './utils/dbVerification';

// Import routes
import authRoutes from './routes/auth';
import employeeRoutes from './routes/employees';
import attendanceRoutes from './routes/attendance';
import leaveRoutes from './routes/leaves';
import payrollRoutes from './routes/payroll';
import dashboardRoutes from './routes/dashboard';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Middleware
app.use(helmet()); // Security headers
app.use(morgan('dev')); // Logging
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check with database status
app.get('/health', async (req: Request, res: Response) => {
  try {
    // Test database connection
    await prisma.$queryRaw`SELECT 1`;
    
    res.json({
      success: true,
      message: 'Dayflow HR Suite API is running',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'API is running but database connection failed',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    error: 'NOT_FOUND',
    data: null,
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server with database connection check
const startServer = async () => {
  // Test database connection before starting server
  console.log('🔍 Checking database connection...');
  const dbConnected = await testDatabaseConnection();
  
  if (!dbConnected) {
    console.error('❌ Failed to connect to database. Please check your DATABASE_URL in .env file');
    console.error('💡 Make sure PostgreSQL is running and DATABASE_URL is correct');
    console.error('💡 Format: DATABASE_URL="postgresql://user:password@host:5432/database?schema=public"');
    process.exit(1);
  }

  // Verify database schema
  console.log('🔍 Verifying database schema...');
  const schemaVerified = await verifyDatabaseSchema();
  
  if (!schemaVerified) {
    console.error('❌ Database schema verification failed');
    console.error('💡 Run: npm run db:push to create database tables');
    process.exit(1);
  }

  // Test database write operations
  console.log('🔍 Testing database operations...');
  const writeTest = await testDatabaseWrite();
  
  if (!writeTest) {
    console.error('❌ Database write test failed');
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
    console.log(`🌐 Frontend URL: ${FRONTEND_URL}`);
    console.log(`💾 Database: PostgreSQL connected`);
  });
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await disconnectDatabase();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await disconnectDatabase();
  process.exit(0);
});

// Start the server
startServer().catch((error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});

export default app;

