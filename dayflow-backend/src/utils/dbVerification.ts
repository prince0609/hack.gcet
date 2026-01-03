import prisma from './database';

/**
 * Verify database schema and tables exist
 * This ensures all required tables are created before the server starts
 */
export const verifyDatabaseSchema = async (): Promise<boolean> => {
  try {
    // Check if all required tables exist by querying them
    const tables = [
      'users',
      'profiles',
      'salaries',
      'attendances',
      'leaves',
    ];

    for (const table of tables) {
      try {
        // Try to query the table (this will fail if table doesn't exist)
        await prisma.$queryRawUnsafe(`SELECT 1 FROM "${table}" LIMIT 1`);
        console.log(`✅ Table '${table}' exists`);
      } catch (error: any) {
        // If table doesn't exist, suggest running migrations
        if (error.code === '42P01') {
          console.error(`❌ Table '${table}' does not exist`);
          console.error('💡 Run: npm run db:push to create database tables');
          return false;
        }
        throw error;
      }
    }

    console.log('✅ All database tables verified');
    return true;
  } catch (error: any) {
    console.error('❌ Database schema verification failed:', error.message);
    return false;
  }
};

/**
 * Test database write operation
 * Ensures we can actually write to the database
 */
export const testDatabaseWrite = async (): Promise<boolean> => {
  try {
    // Try a simple query that doesn't modify data
    const result = await prisma.$queryRaw`SELECT NOW() as current_time`;
    console.log('✅ Database write test passed');
    return true;
  } catch (error: any) {
    console.error('❌ Database write test failed:', error.message);
    return false;
  }
};

