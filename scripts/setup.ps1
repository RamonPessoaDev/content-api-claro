# PowerShell Setup Script for Windows

Write-Host "🚀 Setup do projeto Claro Hits Brasil Backend" -ForegroundColor Green
Write-Host ""

try {
    $nodeVersion = node -v
    Write-Host "✅ Node.js encontrado: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js não encontrado. Por favor, instale Node.js 20+" -ForegroundColor Red
    exit 1
}

try {
    $npmVersion = npm -v
    Write-Host "✅ npm encontrado: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm não encontrado" -ForegroundColor Red
    exit 1
}

try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker encontrado: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Docker não encontrado (opcional)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📦 Instalando dependências..." -ForegroundColor Cyan
npm install

Write-Host ""
Write-Host "📝 Criando arquivo .env..." -ForegroundColor Cyan
if (-not (Test-Path .env)) {
    @"
# Application
PORT=3000
NODE_ENV=development

# Cache
CACHE_TTL_MS=300000
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
"@ | Out-File -FilePath .env -Encoding UTF8
    Write-Host "✅ Arquivo .env criado" -ForegroundColor Green
} else {
    Write-Host "⚠️  Arquivo .env já existe, pulando..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "✅ Setup completo!" -ForegroundColor Green
Write-Host ""
Write-Host "Para iniciar o projeto:" -ForegroundColor Cyan
Write-Host "  1. Com Docker: docker-compose up"
Write-Host "  2. Local: npm run dev (requer Redis rodando)"
Write-Host ""
Write-Host "Para executar apenas o Redis:" -ForegroundColor Cyan
Write-Host "  docker-compose -f docker-compose.dev.yml up -d"
Write-Host ""

