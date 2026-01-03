# Automated Setup Script for Dayflow HR Suite
Write-Host "🚀 Setting up Dayflow HR Suite with Local PostgreSQL" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "📝 Creating .env file..." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Please enter your PostgreSQL password:" -ForegroundColor Yellow
    $pgPassword = Read-Host "PostgreSQL password for 'postgres' user"
    
    $envContent = @"
DATABASE_URL="postgresql://postgres:$pgPassword@localhost:5432/dayflow?schema=public"
JWT_SECRET="dayflow-hr-suite-super-secret-jwt-key-2024-minimum-32-chars"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"
"@
    
    $envContent | Out-File -FilePath ".env" -Encoding UTF8
    Write-Host "✅ .env file created" -ForegroundColor Green
} else {
    Write-Host "✅ .env file already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "📦 Generating Prisma Client..." -ForegroundColor Yellow
npm run db:generate

Write-Host ""
Write-Host "🗄️ Creating database tables..." -ForegroundColor Yellow
Write-Host "   (This will create the database if it doesn't exist)" -ForegroundColor Gray
npm run db:push

Write-Host ""
Write-Host "🌱 Seeding test data..." -ForegroundColor Yellow
npm run db:seed

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next: Run 'npm run dev' to start the backend server" -ForegroundColor Cyan

