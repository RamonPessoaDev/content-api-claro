# Claro - Hits Brasil - Backend API

**Desenvolvido com ❤️ usando NestJS + TypeScript + Redis**

API Backend desenvolvida com **NestJS**, **TypeScript**, **Fastify** e **Redis** para agregação de conteúdo com relacionamentos resolvidos.

## 🚀 Tecnologias

- **NestJS** - Framework Node.js
- **TypeScript** - Tipagem estática
- **Fastify** - Adapter HTTP de alta performance
- **Redis** - Cache distribuído
- **Swagger/OpenAPI** - Documentação da API
- **Jest** - Testes unitários
- **Docker & Docker Compose** - Containerização

## 📋 Requisitos

- Node.js 20+
- npm ou yarn
- Docker e Docker Compose (para execução containerizada)

## 🔧 Instalação e Execução

### Desenvolvimento Local

1. **Clone o repositório**

```bash
git clone <repository-url>
cd content-api-claro
```

2. **Instale as dependências**

```bash
npm install
```

3. **Configure as variáveis de ambiente**

Crie um arquivo `.env` na raiz do projeto (ou use o `.env.example`):

```env
PORT=3000
NODE_ENV=development
CACHE_TTL_MS=300000
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

4. **Inicie o Redis (opcional, via Docker)**

```bash
docker run -d -p 6379:6379 --name redis redis:7-alpine
```

5. **Execute a aplicação em modo desenvolvimento**

```bash
npm run dev
```

A API estará disponível em: `http://localhost:3000`

Documentação Swagger: `http://localhost:3000/docs`

### Produção com Docker Compose

1. **Build e execute os containers**

```bash
docker-compose up --build
```

2. **Acesse a aplicação**

- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/docs`
- Redis: `localhost:6379`

3. **Para parar os containers**

```bash
docker-compose down
```

## 📚 Scripts Disponíveis

```bash
npm run dev          # Executa em modo desenvolvimento com hot reload
npm run build        # Compila o projeto TypeScript
npm run start        # Inicia a aplicação compilada
npm run start:prod   # Inicia em modo produção
npm run test         # Executa os testes unitários
npm run test:watch   # Executa testes em modo watch
npm run test:cov     # Executa testes com cobertura
npm run lint         # Executa o linter
npm run format       # Formata o código com Prettier
```

## 🔌 Endpoints

### Health Check

**GET** `/healthz`

Retorna o status da aplicação.

**Resposta (200 OK):**

```json
{
  "status": "ok"
}
```

### Buscar Página por Slug

**GET** `/content/page/:slug`

Retorna o conteúdo agregado da página com relacionamentos resolvidos.

**Parâmetros:**

- `slug` (path) - Slug da página (ex: `home`)

**Query Parameters:**

- `fields` (opcional) - Campos a serem projetados, separados por vírgula
  - Valores válidos: `title`, `body`, `images`, `subtitle`, `items`
  - Exemplo: `fields=title,images`
- `fresh` (opcional) - Bypass do cache
  - Valores: `true` ou `false`
  - Exemplo: `fresh=true`

**Exemplos de Requisição:**

```bash
# Buscar página completa (com cache)
GET /content/page/home

# Buscar apenas título e imagens
GET /content/page/home?fields=title,images

# Buscar dados frescos (bypass cache)
GET /content/page/home?fresh=true

# Combinar parâmetros
GET /content/page/home?fields=title,images&fresh=true
```

**Resposta (200 OK):**

```json
{
  "slug": "home",
  "title": "Página Inicial",
  "hero": {
    "title": "Bem-vindo à Plataforma",
    "subtitle": "Sua experiência começa aqui",
    "image": "/img/hero-home.jpg"
  },
  "sections": [
    {
      "type": "featured_articles",
      "headline": "Destaques",
      "articles": [
        {
          "uuid": "a1a1a1a1-aaaa-bbbb-cccc-111111111111",
          "slug": "article-1",
          "title": "Artigo 1",
          "body": "Conteúdo detalhado do artigo 1",
          "image": "/img/article1.jpg"
        }
      ]
    },
    {
      "type": "grid",
      "title": "Serviços",
      "items": ["Serviço A", "Serviço B", "Serviço C"]
    }
  ],
  "meta": {
    "cached": true,
    "cache_key": "page:home:all",
    "ttl_ms": 300000
  }
}
```

**Possíveis Erros:**

- `404 Not Found` - Página não encontrada
- `400 Bad Request` - Parâmetro `fields` inválido

## 🏗️ Arquitetura

```
src/
├── controllers/          # Controllers da API
│   ├── health.controller.ts
│   └── content.controller.ts
├── services/            # Lógica de negócio
│   ├── aggregation.service.ts
│   ├── aggregation.service.spec.ts
│   ├── cache.service.ts
│   └── cache.service.spec.ts
├── domain/              # DTOs e Models
│   ├── dtos/
│   │   └── page.dto.ts
│   └── models/
│       └── storyblok-mock-types.ts
├── fixtures/            # Mock de dados
│   └── storyblok.json
├── app.module.ts        # Módulo principal
└── main.ts             # Bootstrap da aplicação
```

## ✅ Funcionalidades

- ✅ Health check endpoint
- ✅ Agregação de conteúdo com resolução de relacionamentos
- ✅ Cache com Redis e TTL configurável
- ✅ Bypass de cache com query param `fresh=true`
- ✅ Projeção de campos com query param `fields`
- ✅ Documentação Swagger/OpenAPI
- ✅ Testes unitários (services)
- ✅ Docker Compose funcional
- ✅ TypeScript com configuração strict
- ✅ Fastify como adapter HTTP

## 🧪 Testes

O projeto inclui testes unitários para os serviços principais:

- **CacheService**: Testes de operações de cache (get, set, delete, clear)
- **AggregationService**: Testes de agregação de conteúdo, resolução de relacionamentos e projeção de campos

Execute os testes:

```bash
npm run test
```

Com cobertura:

```bash
npm run test:cov
```

## 🔐 Cache

O cache é implementado com **Redis** e possui as seguintes características:

- **TTL configurável** via variável de ambiente `CACHE_TTL_MS` (padrão: 300000ms = 5 minutos)
- **Cache keys** no formato: `page:{slug}:{fields}`
  - Exemplo: `page:home:all`
  - Exemplo: `page:home:title,images`
- **Bypass de cache** com query param `fresh=true`
- **Graceful degradation**: Se o Redis não estiver disponível, a aplicação continua funcionando sem cache

## 📝 Variáveis de Ambiente

| Variável         | Descrição                     | Padrão        |
| ---------------- | ----------------------------- | ------------- |
| `PORT`           | Porta da aplicação            | `3000`        |
| `NODE_ENV`       | Ambiente de execução          | `development` |
| `CACHE_TTL_MS`   | TTL do cache em milissegundos | `300000`      |
| `REDIS_HOST`     | Host do Redis                 | `localhost`   |
| `REDIS_PORT`     | Porta do Redis                | `6379`        |
| `REDIS_PASSWORD` | Senha do Redis (opcional)     | -             |

## 📖 Documentação da API

A documentação completa da API está disponível via Swagger em:

**http://localhost:3000/docs**

## 🐳 Docker

### Serviços

- **api**: Aplicação NestJS
- **redis**: Banco de dados Redis para cache

### Comandos úteis

```bash
# Iniciar serviços
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar serviços
docker-compose down

# Rebuild
docker-compose up --build

# Remover volumes
docker-compose down -v
```

## 📄 Licença

MIT
