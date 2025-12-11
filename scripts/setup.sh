#!/bin/bash

echo "🚀 Setup do projeto Claro Hits Brasil Backend"
echo ""

if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Por favor, instale Node.js 20+"
    exit 1
fi

echo "✅ Node.js encontrado: $(node -v)"

if ! command -v npm &> /dev/null; then
    echo "❌ npm não encontrado"
    exit 1
fi

echo "✅ npm encontrado: $(npm -v)"

if command -v docker &> /dev/null; then
    echo "✅ Docker encontrado: $(docker -v)"
else
    echo "⚠️  Docker não encontrado (opcional)"
fi

echo ""
echo "📦 Instalando dependências..."
npm install

echo ""
echo "📝 Criando arquivo .env..."
if [ ! -f .env ]; then
    cat > .env << EOF
# Application
PORT=3000
NODE_ENV=development

# Cache
CACHE_TTL_MS=300000
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
EOF
    echo "✅ Arquivo .env criado"
else
    echo "⚠️  Arquivo .env já existe, pulando..."
fi

echo ""
echo "✅ Setup completo!"
echo ""
echo "Para iniciar o projeto:"
echo "  1. Com Docker: docker-compose up"
echo "  2. Local: npm run dev (requer Redis rodando)"
echo ""
echo "Para executar apenas o Redis:"
echo "  docker-compose -f docker-compose.dev.yml up -d"
echo ""

