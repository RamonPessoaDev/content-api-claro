# 🚀 Quick Start Guide

## Opção 1: Docker Compose (Recomendado - Mais Fácil)

### 1. Certifique-se de ter Docker instalado

```bash
docker --version
docker-compose --version
```

### 2. Clone e inicie o projeto

```bash
# Na pasta do projeto
docker-compose up --build
```

### 3. Acesse a aplicação

- API: http://localhost:3000
- Swagger: http://localhost:3000/docs
- Health Check: http://localhost:3000/healthz

### 4. Teste os endpoints

**Health Check:**

```bash
curl http://localhost:3000/healthz
```

**Buscar página home:**

```bash
curl http://localhost:3000/content/page/home
```

**Buscar com projeção de campos:**

```bash
curl "http://localhost:3000/content/page/home?fields=title,images"
```

**Buscar sem cache (fresh):**

```bash
curl "http://localhost:3000/content/page/home?fresh=true"
```

---

## Opção 2: Desenvolvimento Local

### 1. Pré-requisitos

- Node.js 20+
- Redis (ou use Docker: `docker run -d -p 6379:6379 redis:7-alpine`)

### 2. Instalar dependências

```bash
npm install
```

### 3. Configurar variáveis de ambiente

Crie um arquivo `.env` na raiz:

```env
PORT=3000
NODE_ENV=development
CACHE_TTL_MS=300000
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

### 4. Iniciar Redis (se não tiver local)

```bash
docker-compose -f docker-compose.dev.yml up -d
```

### 5. Executar a aplicação

```bash
npm run dev
```

### 6. Acesse

- API: http://localhost:3000
- Swagger: http://localhost:3000/docs

---

## 🧪 Executar Testes

```bash
# Testes unitários
npm test

# Com cobertura
npm run test:cov

# Watch mode
npm run test:watch
```

---

## 📚 Endpoints Principais

| Método | Endpoint              | Descrição              |
| ------ | --------------------- | ---------------------- |
| GET    | `/healthz`            | Health check           |
| GET    | `/content/page/:slug` | Buscar página por slug |
| GET    | `/docs`               | Documentação Swagger   |

### Query Parameters para `/content/page/:slug`

- `fields`: Projeção de campos (ex: `title,images,body`)
- `fresh`: Bypass do cache (ex: `true`)

---

## 🎯 Exemplos de Uso

### 1. Buscar página completa

```bash
curl http://localhost:3000/content/page/home | jq
```

### 2. Buscar apenas título e imagens

```bash
curl "http://localhost:3000/content/page/home?fields=title,images" | jq
```

### 3. Buscar artigo

```bash
curl http://localhost:3000/content/page/article-1 | jq
```

### 4. Verificar cache

```bash
# Primeira chamada - cache miss
curl http://localhost:3000/content/page/home | jq '.meta'

# Segunda chamada - cache hit
curl http://localhost:3000/content/page/home | jq '.meta'

# Bypass cache
curl "http://localhost:3000/content/page/home?fresh=true" | jq '.meta'
```

---

## 🐛 Troubleshooting

### Redis não conecta

```bash
# Verificar se Redis está rodando
docker ps | grep redis

# Reiniciar Redis
docker-compose restart redis

# Ver logs do Redis
docker-compose logs redis
```

### API não inicia

```bash
# Ver logs
docker-compose logs api

# Rebuild
docker-compose down
docker-compose up --build
```

### Erro de porta em uso

```bash
# Alterar a porta no .env ou docker-compose.yml
PORT=3001
```

---

## 📖 Documentação Completa

Para documentação completa, consulte o [README.md](./README.md)
