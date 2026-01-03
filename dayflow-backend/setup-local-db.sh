#!/bin/bash
# Bash script to setup local PostgreSQL database for Dayflow HR Suite

echo "🚀 Setting up local PostgreSQL database for Dayflow HR Suite"
echo ""

# Check if PostgreSQL is installed
echo "🔍 Checking PostgreSQL installation..."
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed or not in PATH"
    echo ""
    echo "Please install PostgreSQL:"
    echo "  macOS: brew install postgresql"
    echo "  Ubuntu/Debian: sudo apt-get install postgresql postgresql-contrib"
    echo "  Fedora: sudo dnf install postgresql postgresql-server"
    echo ""
    echo "After installation, restart this script."
    exit 1
fi

echo "✅ PostgreSQL found"
echo ""

# Get PostgreSQL connection details
echo "📝 Enter PostgreSQL connection details:"
read -p "PostgreSQL username (default: postgres): " pg_user
pg_user=${pg_user:-postgres}

read -sp "PostgreSQL password: " pg_password
echo ""

read -p "PostgreSQL port (default: 5432): " pg_port
pg_port=${pg_port:-5432}

echo ""
echo "🔧 Creating database..."

# Create database
export PGPASSWORD="$pg_password"
create_result=$(psql -U "$pg_user" -p "$pg_port" -d postgres -c "CREATE DATABASE dayflow;" 2>&1)

if [ $? -eq 0 ] || echo "$create_result" | grep -q "already exists"; then
    echo "✅ Database 'dayflow' created or already exists"
else
    echo "⚠️  Database creation: $create_result"
    echo "   (This is OK if database already exists)"
fi

# Create .env file
echo ""
echo "📝 Creating .env file..."

cat > .env << EOF
# Database - Local PostgreSQL
DATABASE_URL="postgresql://$pg_user:$pg_password@localhost:$pg_port/dayflow?schema=public"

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
EOF

echo "✅ .env file created"

# Clear password from environment
unset PGPASSWORD

echo ""
echo "✅ Local PostgreSQL database setup complete!"
echo ""
echo "Next steps:"
echo "1. Run: npm install"
echo "2. Run: npm run db:generate"
echo "3. Run: npm run db:push"
echo "4. Run: npm run db:seed (optional - creates test data)"
echo "5. Run: npm run dev"
echo ""

