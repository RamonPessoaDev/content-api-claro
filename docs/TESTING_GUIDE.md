# 🧪 Guia Completo de Testes da API

## 📋 Checklist de Testes

### ✅ Requisitos Obrigatórios

- [ ] GET /healthz retorna `{ "status": "ok" }`
- [ ] GET /content/page/:slug retorna conteúdo agregado
- [ ] Relacionamentos são resolvidos (UUIDs → objetos completos)
- [ ] Cache funciona com Redis
- [ ] Query param `fresh=true` bypassa cache
- [ ] Query param `fields` faz projeção de campos
- [ ] Erro 404 para slug inexistente
- [ ] Erro 400 para fields inválido
- [ ] Meta incluído na resposta (cached, cache_key, ttl_ms)

---

## 🚀 Como Iniciar a API

### Opção 1: Docker Compose

```bash
docker compose up --build
```

### Opção 2: Local

```bash
npm install
docker compose -f docker-compose.dev.yml up -d
npm run dev
```

Aguarde a mensagem:

```
🚀 Application is running on: http://localhost:3000
📚 Swagger documentation available at: http://localhost:3000/docs
```

---

## 🔍 Testes Manuais

### 1. Health Check ✅

**Request:**

```bash
curl http://localhost:3000/healthz
```

**Expected Response (200 OK):**

```json
{
  "status": "ok"
}
```

---

### 2. Buscar Página Completa (sem cache) ✅

**Request:**

```bash
curl http://localhost:3000/content/page/home
```

**Expected Response (200 OK):**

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
        },
        {
          "uuid": "b2b2b2b2-bbbb-cccc-dddd-222222222222",
          "slug": "article-2",
          "title": "Artigo 2",
          "body": "Conteúdo detalhado do artigo 2",
          "image": "/img/article2.jpg"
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
    "cached": false,
    "cache_key": "page:home:all",
    "ttl_ms": 300000
  }
}
```

**✅ Verificar:**

- Relacionamentos resolvidos (UUIDs dos artigos viraram objetos completos)
- `meta.cached = false` (primeira vez)
- Estrutura diferente do mock original

---

### 3. Testar Cache (segunda requisição) ✅

**Request:**

```bash
curl http://localhost:3000/content/page/home
```

**Expected:**

```json
{
  ...
  "meta": {
    "cached": true,  ← Deve ser true agora
    "cache_key": "page:home:all",
    "ttl_ms": 300000
  }
}
```

**✅ Verificar:**

- `meta.cached = true` (veio do Redis)

---

### 4. Bypass de Cache com fresh=true ✅

**Request:**

```bash
curl "http://localhost:3000/content/page/home?fresh=true"
```

**Expected:**

```json
{
  ...
  "meta": {
    "cached": false,  ← Sempre false com fresh=true
    "cache_key": "page:home:all",
    "ttl_ms": 300000
  }
}
```

**✅ Verificar:**

- `meta.cached = false` mesmo se estiver em cache

---

### 5. Projeção de Campos (fields=title,images) ✅

**Request:**

```bash
curl "http://localhost:3000/content/page/home?fields=title,images"
```

**Expected Response (200 OK):**

```json
{
  "slug": "home",
  "title": "Página Inicial",
  "hero": {
    "title": "Bem-vindo à Plataforma",
    "image": "/img/hero-home.jpg"
    // subtitle NÃO deve aparecer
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
          "image": "/img/article1.jpg"
          // body NÃO deve aparecer
        },
        {
          "uuid": "b2b2b2b2-bbbb-cccc-dddd-222222222222",
          "slug": "article-2",
          "title": "Artigo 2",
          "image": "/img/article2.jpg"
          // body NÃO deve aparecer
        }
      ]
    },
    {
      "type": "grid",
      "title": "Serviços"
      // items NÃO deve aparecer
    }
  ],
  "meta": {
    "cached": false,
    "cache_key": "page:home:title,images",
    "ttl_ms": 300000
  }
}
```

**✅ Verificar:**

- Apenas campos `title` e `images` aparecem
- `subtitle` e `body` foram removidos
- Cache key inclui os fields: `page:home:title,images`

---

### 6. Combinar fields + fresh ✅

**Request:**

```bash
curl "http://localhost:3000/content/page/home?fields=title,body&fresh=true"
```

**Expected:**

```json
{
  "slug": "home",
  "title": "Página Inicial",
  "hero": {
    "title": "Bem-vindo à Plataforma"
    // image e subtitle NÃO aparecem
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
          "body": "Conteúdo detalhado do artigo 1"
          // image NÃO aparece
        },
        ...
      ]
    },
    ...
  ],
  "meta": {
    "cached": false,
    "cache_key": "page:home:title,body",
    "ttl_ms": 300000
  }
}
```

---

### 7. Erro 404 - Página Inexistente ❌

**Request:**

```bash
curl http://localhost:3000/content/page/nonexistent
```

**Expected Response (404 Not Found):**

```json
{
  "statusCode": 404,
  "message": "Page with slug \"nonexistent\" not found",
  "error": "Not Found"
}
```

---

### 8. Erro 400 - Fields Inválido ❌

**Request:**

```bash
curl "http://localhost:3000/content/page/home?fields=invalid,field"
```

**Expected Response (400 Bad Request):**

```json
{
  "statusCode": 400,
  "message": "Invalid fields: invalid, field",
  "error": "Bad Request"
}
```

---

## 📊 Swagger UI - Testes Interativos

### Como Acessar

1. Abra o navegador: **http://localhost:3000/docs**

2. Você verá a interface do Swagger com todos os endpoints

### Como Testar no Swagger

#### 1. Testar Health Check

1. Expanda **Health → GET /healthz**
2. Clique em **"Try it out"**
3. Clique em **"Execute"**
4. Veja a resposta em **"Response body"**

✅ Deve retornar:

```json
{
  "status": "ok"
}
```

#### 2. Testar Página Completa

1. Expanda **Content → GET /content/page/{slug}**
2. Clique em **"Try it out"**
3. No campo **slug**, digite: `home`
4. Deixe **fields** e **fresh** em branco
5. Clique em **"Execute"**
6. Veja a resposta com todos os dados agregados

✅ Verificar:

- Hero completo
- Sections com artigos resolvidos
- Meta com `cached: false` (primeira vez)

#### 3. Testar Projeção de Campos

1. Expanda **Content → GET /content/page/{slug}**
2. Clique em **"Try it out"**
3. **slug**: `home`
4. **fields**: `title,images`
5. **fresh**: deixe em branco
6. Clique em **"Execute"**

✅ Verificar:

- Apenas campos `title` e `images` na resposta
- `body` e `subtitle` ausentes

#### 4. Testar Bypass de Cache

1. **slug**: `home`
2. **fields**: deixe em branco
3. **fresh**: `true`
4. Clique em **"Execute"**

✅ Verificar:

- `meta.cached: false`

#### 5. Testar Erro 404

1. **slug**: `nonexistent`
2. Clique em **"Execute"**

✅ Deve retornar:

- Status Code: **404**
- Message: "Page with slug \"nonexistent\" not found"

#### 6. Testar Erro 400

1. **slug**: `home`
2. **fields**: `invalid,wrongfield`
3. Clique em **"Execute"**

✅ Deve retornar:

- Status Code: **400**
- Message: "Invalid fields: invalid, wrongfield"

---

## 📝 Checklist Final de Validação

### Funcionalidades Básicas

- [ ] API inicia sem erros
- [ ] Health check responde corretamente
- [ ] Swagger UI acessível em /docs

### Agregação de Conteúdo

- [ ] Página home retorna dados completos
- [ ] UUIDs de artigos são resolvidos para objetos completos
- [ ] Hero está presente e completo
- [ ] Sections contém featured_articles e grid
- [ ] Featured_articles contém array de artigos completos (não UUIDs)
- [ ] Grid contém array de items

### Cache

- [ ] Primeira requisição: `meta.cached = false`
- [ ] Segunda requisição: `meta.cached = true`
- [ ] Cache key no formato correto: `page:{slug}:{fields}`
- [ ] TTL configurado corretamente (300000ms)
- [ ] `fresh=true` sempre retorna `cached = false`

### Projeção de Campos

- [ ] `fields=title,images` retorna apenas esses campos
- [ ] Campos não solicitados são removidos
- [ ] Cache key diferente para fields diferentes
- [ ] Estrutura mantém integridade (slug, uuid sempre presentes)

### Tratamento de Erros

- [ ] 404 para slug inexistente
- [ ] 400 para fields inválido
- [ ] Mensagens de erro claras e descritivas

### Mock Data

- [ ] Não expõe estrutura crua do Storyblok
- [ ] DTO é diferente do mock original
- [ ] Relacionamentos sempre resolvidos antes de retornar

---

## 🔍 Verificar Redis

```bash
# Conectar ao Redis
docker exec -it claro-hits-redis redis-cli

# Ver todas as chaves
KEYS *

# Ver valor de uma chave
GET "page:home:all"

# Ver TTL
TTL "page:home:all"

# Limpar cache
FLUSHDB
```

---

## 📚 Documentos Relacionados

- **README.md** - Documentação completa
- **QUICKSTART.md** - Como iniciar rapidamente
