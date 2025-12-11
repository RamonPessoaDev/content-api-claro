# 📋 Visão Geral do Projeto

## 🎯 Requisitos Atendidos

### ✅ Requisitos Técnicos Mínimos

| Requisito                | Status | Localização                             |
| ------------------------ | ------ | --------------------------------------- |
| TypeScript com tsconfig  | ✅     | `tsconfig.json`                         |
| Framework NestJS         | ✅     | `src/app.module.ts`, `src/main.ts`      |
| Fastify adapter          | ✅     | `src/main.ts` (FastifyAdapter)          |
| Redis para cache         | ✅     | `src/services/cache.service.ts`         |
| Bypass com fresh=true    | ✅     | `src/controllers/content.controller.ts` |
| Swagger/OpenAPI em /docs | ✅     | `src/main.ts`                           |
| Testes unitários         | ✅     | `src/services/*.spec.ts`                |
| Docker Compose           | ✅     | `docker-compose.yml`                    |

### ✅ Endpoints Obrigatórios

| Endpoint                | Status | Controller          |
| ----------------------- | ------ | ------------------- |
| GET /healthz            | ✅     | `HealthController`  |
| GET /content/page/:slug | ✅     | `ContentController` |

### ✅ Funcionalidades

- ✅ **Agregação de conteúdo**: Resolve relacionamentos (UUIDs → objetos)
- ✅ **Cache com Redis**: TTL configurável via env
- ✅ **Bypass de cache**: Query param `fresh=true`
- ✅ **Projeção de campos**: Query param `fields=title,images,body`
- ✅ **Validação de campos**: Retorna 400 para campos inválidos
- ✅ **Tratamento de erros**: 404 para slugs inexistentes
- ✅ **Mock JSON**: Fixtures com relacionamentos
- ✅ **DTO estável**: Estrutura orientada ao frontend

---

## 📁 Estrutura do Projeto

```
content-api-claro/
├── docs/
│   ├── API_EXAMPLES.md           # Exemplos de API (req e res)
│   ├── ARCHITECTURE.md           # Arquitetura e decisões técnicas
│   ├── PROJECT_OVERVIEW.md       # Este arquivo
│   ├── QUICKSTART.md             # Guia rápido
│   ├── TESTING_GUIDE.md          # Guia completo de testes da API
├── src/
│   ├── controllers/              # Controllers da API
│   │   ├── health.controller.ts    # Health check
│   │   └── content.controller.ts   # Content aggregation
│   ├── services/                 # Lógica de negócio
│   │   ├── aggregation.service.ts  # Agregação e resolução
│   │   ├── aggregation.service.spec.ts
│   │   ├── cache.service.ts        # Redis cache
│   │   └── cache.service.spec.ts
│   ├── domain/                   # DTOs e Models
│   │   ├── dtos/
│   │   │   └── page.dto.ts         # DTOs para responses
│   │   └── models/
│   │       └── storyblok-mock-types.ts
│   ├── fixtures/                 # Mock data
│   │   └── storyblok.json          # Mock do Storyblok
│   ├── app.module.ts             # Módulo principal
│   └── main.ts                   # Bootstrap
├── scripts/                      # Scripts de setup
│   ├── setup.sh                    # Setup Unix/Linux/Mac
│   ├── setup.ps1                   # Setup Windows
│   └── test-api.sh                 # Setup Test API
├── test/                         # Testes E2E
│   └── jest-e2e.json
├── docker-compose.yml            # Produção
├── docker-compose.dev.yml        # Desenvolvimento
├── Dockerfile                    # Build da aplicação
├── package.json                  # Dependências e scripts
├── tsconfig.json                 # Configuração TypeScript
├── nest-cli.json                 # Configuração NestJS
├── Makefile                      # Comandos úteis
└── README.md                     # Documentação principal
```

---

## 🔧 Tecnologias Utilizadas

| Tecnologia      | Versão | Propósito                       |
| --------------- | ------ | ------------------------------- |
| Node.js         | 20+    | Runtime JavaScript              |
| TypeScript      | 5.3+   | Tipagem estática                |
| NestJS          | 10.3+  | Framework backend               |
| Fastify         | -      | Adapter HTTP (alta performance) |
| Redis           | 7      | Cache distribuído               |
| Swagger/OpenAPI | -      | Documentação da API             |
| Jest            | 29+    | Testes unitários                |
| Docker          | -      | Containerização                 |

---

## 🚀 Como Iniciar

### Opção 1: Docker Compose (Recomendado)

```bash
# Iniciar tudo (API + Redis)
docker-compose up --build

# Acessar
# API: http://localhost:3000
# Swagger: http://localhost:3000/docs
```

### Opção 2: Desenvolvimento Local

```bash
# 1. Instalar dependências
npm install

# 2. Criar arquivo .env
# (veja env.development.example)

# 3. Iniciar Redis
docker-compose -f docker-compose.dev.yml up -d

# 4. Executar aplicação
npm run dev
```

### Opção 3: Scripts de Setup

```bash
# Unix/Linux/Mac
bash scripts/setup.sh

# Windows PowerShell
.\scripts\setup.ps1

# Depois
npm run dev
```

---

## 📊 Exemplos de Uso

### 1. Health Check

```bash
curl http://localhost:3000/healthz
```

**Response:**

```json
{
  "status": "ok"
}
```

### 2. Buscar Página Completa

```bash
curl http://localhost:3000/content/page/home
```

**Response:** Objeto completo com hero, sections e artigos resolvidos

### 3. Buscar com Projeção de Campos

```bash
curl "http://localhost:3000/content/page/home?fields=title,images"
```

**Response:** Apenas campos `title` e `images` (e derivatives)

### 4. Bypass de Cache

```bash
curl "http://localhost:3000/content/page/home?fresh=true"
```

**Response:** Dados frescos, `meta.cached = false`

---

## 🧪 Testes

### Executar Testes

```bash
# Todos os testes
npm test

# Com cobertura
npm run test:cov

# Watch mode
npm run test:watch
```

### Cobertura de Testes

- ✅ **CacheService**: Operações get/set/delete/clear
- ✅ **AggregationService**: Agregação, resolução de relacionamentos, projeção de campos
- ✅ **Validação de campos**: Campos válidos/inválidos
- ✅ **Tratamento de erros**: 404, relacionamentos não encontrados

---

## 📖 Documentação

### Swagger/OpenAPI

Acesse: `http://localhost:3000/docs`

Documentação interativa completa com:

- Todos os endpoints
- Parâmetros e query strings
- Schemas de request/response
- Exemplos

### Arquivos de Documentação

- `README.md` - Documentação completa do projeto
- `QUICKSTART.md` - Guia rápido de início
- `PROJECT_OVERVIEW.md` - Este arquivo (visão geral)

---

## 🐳 Docker

### Serviços

- **api**: NestJS application (porta 3000)
- **redis**: Redis cache (porta 6379)

### Comandos Úteis

```bash
# Iniciar
docker-compose up -d

# Logs
docker-compose logs -f api

# Parar
docker-compose down

# Rebuild
docker-compose up --build
```

---

## 🔐 Variáveis de Ambiente

Arquivo: `.env`

```env
PORT=3000                # Porta da aplicação
NODE_ENV=development     # Ambiente
CACHE_TTL_MS=300000      # TTL do cache (5 min)
REDIS_HOST=localhost     # Host do Redis
REDIS_PORT=6379          # Porta do Redis
REDIS_PASSWORD=          # Senha (opcional)
```

---

## 📝 Scripts NPM Disponíveis

| Script     | Comando              | Descrição                      |
| ---------- | -------------------- | ------------------------------ |
| dev        | `npm run dev`        | Desenvolvimento com hot reload |
| build      | `npm run build`      | Compila o projeto              |
| start      | `npm run start`      | Inicia compilado               |
| start:prod | `npm run start:prod` | Produção                       |
| test       | `npm run test`       | Testes unitários               |
| test:watch | `npm run test:watch` | Testes em watch                |
| test:cov   | `npm run test:cov`   | Cobertura                      |
| lint       | `npm run lint`       | Linter                         |
| format     | `npm run format`     | Prettier                       |

---

## 🎨 Arquitetura

### Camadas

1. **Controllers** - Recebem requests HTTP, validam query params
2. **Services** - Lógica de negócio (agregação, cache)
3. **Domain** - DTOs e Models (tipos)
4. **Fixtures** - Mock data (storyblok.json)

### Fluxo de Dados

```
Client Request
    ↓
ContentController
    ↓
CacheService (check cache)
    ↓ (cache miss)
AggregationService
    ↓ (resolve relationships)
Response DTO
    ↓
CacheService (save)
    ↓
Client Response
```
