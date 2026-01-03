#!/usr/bin/env node
/**
 * Setup script for local PostgreSQL database
 * This script helps set up the local PostgreSQL database for Dayflow HR Suite
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setupDatabase() {
  console.log('🚀 Setting up local PostgreSQL database for Dayflow HR Suite\n');

  // Check if PostgreSQL is installed
  console.log('🔍 Checking PostgreSQL installation...');
  try {
    execSync('psql --version', { stdio: 'ignore' });
    console.log('✅ PostgreSQL is installed\n');
  } catch (error) {
    console.error('❌ PostgreSQL is not installed or not in PATH\n');
    console.log('Please install PostgreSQL:');
    console.log('  Windows: Download from https://www.postgresql.org/download/windows/');
    console.log('  macOS: brew install postgresql');
    console.log('  Linux: sudo apt-get install postgresql postgresql-contrib\n');
    process.exit(1);
  }

  // Get connection details
  console.log('📝 Enter PostgreSQL connection details:');
  const pgUser = await question('PostgreSQL username (default: postgres): ') || 'postgres';
  const pgPassword = await question('PostgreSQL password: ');
  const pgPort = await question('PostgreSQL port (default: 5432): ') || '5432';

  console.log('\n🔧 Creating database...');

  // Create database
  try {
    process.env.PGPASSWORD = pgPassword;
    execSync(`psql -U ${pgUser} -p ${pgPort} -d postgres -c "CREATE DATABASE dayflow;"`, {
      stdio: 'ignore'
    });
    console.log('✅ Database \'dayflow\' created\n');
  } catch (error) {
    // Database might already exist, which is fine
    console.log('⚠️  Database might already exist (this is OK)\n');
  }

  // Create .env file
  console.log('📝 Creating .env file...');

  const envContent = `# Database - Local PostgreSQL
DATABASE_URL="postgresql://${pgUser}:${pgPassword}@localhost:${pgPort}/dayflow?schema=public"

# JWT
JWT_SECRET="dayflow-hr-suite-super-secret-jwt-key-2024-minimum-32-chars"
JWT_EXPIRES_IN="7d"

# Server
PORT=5000
NODE_ENV=development

# Email Configuration (Optional - for email verification)
EMAIL_USER=""
EMAIL_PASS=""
EMAIL_FROM="Dayflow HR Suite <noreply@dayflow.com>"

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:5173"
`;

  fs.writeFileSync(path.join(__dirname, '.env'), envContent);
  console.log('✅ .env file created\n');

  // Clear password from environment
  delete process.env.PGPASSWORD;

  console.log('✅ Local PostgreSQL database setup complete!\n');
  console.log('Next steps:');
  console.log('1. Run: npm install');
  console.log('2. Run: npm run db:generate');
  console.log('3. Run: npm run db:push');
  console.log('4. Run: npm run db:seed (optional - creates test data)');
  console.log('5. Run: npm run dev\n');

  rl.close();
}

setupDatabase().catch(error => {
  console.error('❌ Error:', error.message);
  process.exit(1);
});

