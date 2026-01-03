# PowerShell script to setup local PostgreSQL database for Dayflow HR Suite
# Run this script as Administrator

Write-Host "🚀 Setting up local PostgreSQL database for Dayflow HR Suite" -ForegroundColor Cyan
Write-Host ""

# Check if PostgreSQL is installed
Write-Host "🔍 Checking PostgreSQL installation..." -ForegroundColor Yellow
$pgPath = Get-Command psql -ErrorAction SilentlyContinue

if (-not $pgPath) {
    Write-Host "❌ PostgreSQL is not installed or not in PATH" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install PostgreSQL:" -ForegroundColor Yellow
    Write-Host "1. Download from: https://www.postgresql.org/download/windows/" -ForegroundColor Cyan
    Write-Host "2. Or use: winget install PostgreSQL.PostgreSQL" -ForegroundColor Cyan
    Write-Host "3. Make sure to add PostgreSQL to PATH during installation" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "After installation, restart this script." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ PostgreSQL found at: $($pgPath.Source)" -ForegroundColor Green
Write-Host ""

# Get PostgreSQL connection details
Write-Host "📝 Enter PostgreSQL connection details:" -ForegroundColor Yellow
$pgUser = Read-Host "PostgreSQL username (default: postgres)"
if ([string]::IsNullOrWhiteSpace($pgUser)) {
    $pgUser = "postgres"
}

$pgPassword = Read-Host "PostgreSQL password" -AsSecureString
$pgPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($pgPassword)
)

$pgPort = Read-Host "PostgreSQL port (default: 5432)"
if ([string]::IsNullOrWhiteSpace($pgPort)) {
    $pgPort = "5432"
}

Write-Host ""
Write-Host "🔧 Creating database..." -ForegroundColor Yellow

# Set PGPASSWORD environment variable for psql
$env:PGPASSWORD = $pgPasswordPlain

# Create database
$createDbQuery = "CREATE DATABASE dayflow;"
$createDbResult = & psql -U $pgUser -p $pgPort -c $createDbQuery postgres 2>&1

if ($LASTEXITCODE -eq 0 -or $createDbResult -match "already exists") {
    Write-Host "✅ Database 'dayflow' created or already exists" -ForegroundColor Green
} else {
    Write-Host "⚠️  Database creation result: $createDbResult" -ForegroundColor Yellow
    Write-Host "   (This is OK if database already exists)" -ForegroundColor Yellow
}

# Create .env file
Write-Host ""
Write-Host "📝 Creating .env file..." -ForegroundColor Yellow

$envContent = @"
# Database - Local PostgreSQL
DATABASE_URL="postgresql://$pgUser`:$pgPasswordPlain@localhost:$pgPort/dayflow?schema=public"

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
"@

$envContent | Out-File -FilePath ".env" -Encoding UTF8 -Force
Write-Host "✅ .env file created" -ForegroundColor Green

# Clear password from environment
$env:PGPASSWORD = ""

Write-Host ""
Write-Host "✅ Local PostgreSQL database setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Run: npm install" -ForegroundColor Yellow
Write-Host "2. Run: npm run db:generate" -ForegroundColor Yellow
Write-Host "3. Run: npm run db:push" -ForegroundColor Yellow
Write-Host "4. Run: npm run db:seed (optional - creates test data)" -ForegroundColor Yellow
Write-Host "5. Run: npm run dev" -ForegroundColor Yellow
Write-Host ""

