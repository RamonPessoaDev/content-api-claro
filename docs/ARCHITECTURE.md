# 🏗️ Arquitetura e Decisões Técnicas

## Visão Geral

Este documento explica as decisões arquiteturais e tecnológicas do projeto.

---

## 🎯 Escolhas Tecnológicas

### 1. NestJS

**Por que NestJS?**

- ✅ Framework maduro e robusto para Node.js
- ✅ Arquitetura modular e escalável
- ✅ TypeScript first-class support
- ✅ Dependency Injection nativo
- ✅ Decorators para código limpo
- ✅ Ecossistema rico (Swagger, Testing, etc)
- ✅ Segue princípios SOLID e Clean Architecture

**Alternativas consideradas:**

- Fastify direto: Menos estruturado
- Express: Menos opinionado, mais boilerplate
- Ts.ED: Menos popular, menor comunidade

### 2. Fastify Adapter

**Por que Fastify como adapter?**

- ✅ **2x mais rápido** que Express
- ✅ Baixo overhead de memória
- ✅ Schema validation nativo
- ✅ Compatível com NestJS via adapter
- ✅ Suporte nativo a async/await

### 3. Redis

**Por que Redis para cache?**

- ✅ In-memory, extremamente rápido
- ✅ Suporte a TTL (Time To Live)
- ✅ Distribuído (escala horizontalmente)
- ✅ Persistência opcional
- ✅ Estruturas de dados versáteis
- ✅ Amplamente adotado na indústria

**Alternativas consideradas:**

- In-memory (Map/Object): Não persiste, não escala
- Memcached: Menos features que Redis
- Database cache: Mais lento

### 4. TypeScript

**Benefícios:**

- ✅ Type safety em tempo de compilação
- ✅ Melhor IntelliSense e autocomplete
- ✅ Refactoring seguro
- ✅ Documentação via tipos
- ✅ Previne bugs comuns

---

## 🏛️ Arquitetura em Camadas

### Diagrama

```
┌─────────────────────────────────────┐
│         HTTP Layer (Fastify)        │
│         Controllers                 │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│      Business Logic Layer           │
│      Services                       │
│      - AggregationService           │
│      - CacheService                 │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│      Domain Layer                   │
│      DTOs, Models, Types            │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│      Data Layer                     │
│      Redis, Fixtures (Mock)         │
└─────────────────────────────────────┘
```

### Responsabilidades

#### Controllers (`src/controllers/`)

- Receber requisições HTTP
- Validar query parameters
- Chamar services
- Retornar responses HTTP
- **NÃO** contém lógica de negócio

#### Services (`src/services/`)

- Lógica de negócio
- Agregação de dados
- Gestão de cache
- Resolução de relacionamentos
- **NÃO** conhece HTTP

#### Domain (`src/domain/`)

- DTOs (Data Transfer Objects)
- Models/Types
- Interfaces
- **Sem lógica**, apenas estruturas

#### Fixtures (`src/fixtures/`)

- Mock data (JSON)
- Simulação de Storyblok API
- Fonte de dados estática

---

## 🔄 Fluxo de Dados

### Request Flow

```
1. Client Request
   ↓
2. Fastify Adapter (HTTP)
   ↓
3. ContentController
   ├─ Valida query params (fields, fresh)
   └─ Extrai slug do path
   ↓
4. CacheService.get(cacheKey)
   ├─ Cache Hit → Return cached data (meta.cached=true)
   └─ Cache Miss → Continue
   ↓
5. AggregationService.getPageBySlug(slug, fields)
   ├─ Busca story no mock
   ├─ Resolve relacionamentos (UUIDs → Objects)
   ├─ Aplica projeção de campos
   └─ Retorna PageDTO
   ↓
6. CacheService.set(cacheKey, data, TTL)
   ↓
7. Controller adiciona metadata
   ├─ cached: false
   ├─ cache_key: "page:home:all"
   └─ ttl_ms: 300000
   ↓
8. Return Response (meta.cached=false)
```

### Cache Strategy

**Cache Key Pattern:**

```
page:{slug}:{fields}

Exemplos:
- page:home:all
- page:home:title,images
- page:about:title,body
```

**TTL (Time To Live):**

- Configurável via env: `CACHE_TTL_MS`
- Padrão: 300000ms (5 minutos)
- Após TTL, dados expiram automaticamente

**Cache Bypass:**

- Query param `fresh=true`
- Força busca de dados frescos
- Não salva no cache

---

## 📦 Módulos e Dependências

### Módulo Principal (`AppModule`)

```typescript
AppModule
├─ ConfigModule (global)
├─ Controllers
│  ├─ HealthController
│  └─ ContentController
└─ Providers (Services)
   ├─ AggregationService
   └─ CacheService
```

### Injeção de Dependências

```typescript
ContentController
  └─ depends on → AggregationService
  └─ depends on → CacheService
       └─ depends on → ConfigService

// Gerenciado automaticamente pelo NestJS
```

---

## 🧩 Padrões de Design

### 1. Dependency Injection (DI)

- Services injetados via constructor
- Facilitado pelo NestJS
- Testável e desacoplado

### 2. Repository Pattern (Adaptado)

- `AggregationService` age como repository
- Abstrai fonte de dados (mock JSON)
- Fácil de substituir por API real

### 3. DTO Pattern

- Objetos de transferência de dados
- Validação com `class-validator`
- Documentação com Swagger decorators

### 4. Adapter Pattern

- Fastify como adapter para HTTP
- Redis client encapsulado no CacheService
- Fácil trocar implementações

### 5. Strategy Pattern (Projeção)

- `applyFieldsProjection` no AggregationService
- Estratégia dinâmica baseada em `fields`

---

## 🔐 Tratamento de Erros

### Error Handling Strategy

```typescript
// 404 - Not Found
throw new NotFoundException("Page not found");

// 400 - Bad Request
throw new BadRequestException("Invalid fields");

// Outros erros são capturados pelo NestJS
// e retornados como 500 Internal Server Error
```

### Error Response Format (NestJS Padrão)

```json
{
  "statusCode": 404,
  "message": "Page with slug \"test\" not found",
  "error": "Not Found"
}
```

---

## ⚡ Performance Optimizations

### 1. Redis Cache

- Reduz latência de ~50ms para ~5ms
- Diminui processamento CPU
- Escala horizontalmente

### 2. Fastify

- Parser JSON otimizado
- Baixo overhead
- Schema-based validation

### 3. Índices em Memória

```typescript
private storiesBySlug: Map<string, Story>
private storiesByUuid: Map<string, Story>

// O(1) lookup em vez de O(n) array.find()
```

### 4. Projeção de Campos

- Retorna apenas dados necessários
- Reduz tamanho da resposta
- Menor uso de banda

---

## 🧪 Estratégia de Testes

### Pirâmide de Testes

```
        / \
       /E2E\        ← Poucos (planejado)
      /------\
     /  Int.  \     ← Alguns (planejado)
    /----------\
   /   Unit     \   ← Muitos (implementado)
  /--------------\
```

### Testes Unitários Implementados

1. **CacheService**
   - Operações CRUD (get, set, delete, clear)
   - Graceful degradation
   - TTL handling

2. **AggregationService**
   - Busca por slug
   - Resolução de relacionamentos
   - Projeção de campos
   - Validação de campos
   - Tratamento de erros (404)

### Mocking Strategy

```typescript
{
  provide: ConfigService,
  useValue: {
    get: jest.fn((key, defaultValue) => mockConfig[key] ?? defaultValue)
  }
}
```

---

## 🐳 Containerização

### Multi-stage Build

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder

# Stage 2: Production
FROM node:20-alpine
```

### Docker Compose Services

```yaml
services:
  redis:
    - Health check configurado
    - Volume para persistência
    - Restart policy

  api:
    - Depends on redis
    - Wait for redis health
    - Environment variables
    - Restart policy
```

## 🛡️ Segurança

### Implementado

- ✅ Validation Pipes (input sanitization)
- ✅ CORS configurável
- ✅ Helmet (headers de segurança) - ready
- ✅ Rate limiting - ready (via decorator)

### Próximos Passos (Produção)

- [ ] Autenticação (JWT)
- [ ] API Keys
- [ ] Rate limiting ativo
- [ ] HTTPS/TLS
- [ ] Secrets management

---

## 🎓 Princípios Seguidos

### SOLID

- **S**ingle Responsibility: Cada classe tem uma responsabilidade
- **O**pen/Closed: Extensível via interfaces
- **L**iskov Substitution: Services substituíveis
- **I**nterface Segregation: Interfaces específicas
- **D**ependency Inversion: Depende de abstrações

### Clean Code

- Nomes descritivos
- Funções pequenas e focadas
- Comentários mínimos (quase nenhum) (código auto-explicativo)
- DRY (Don't Repeat Yourself)

---

## 🔗 Referências

- [NestJS Documentation](https://docs.nestjs.com/)
- [Fastify Documentation](https://www.fastify.io/)
- [Redis Documentation](https://redis.io/docs/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [The Twelve-Factor App](https://12factor.net/)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
