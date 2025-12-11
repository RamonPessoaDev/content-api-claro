# 📡 Exemplos de API

Este arquivo contém exemplos práticos de requisições e respostas da API.

---

## 1. Health Check

### Request

```bash
curl -X GET http://localhost:3000/healthz
```

### Response (200 OK)

```json
{
  "status": "ok"
}
```

---

## 2. Buscar Página Completa (Home)

### Request

```bash
curl -X GET http://localhost:3000/content/page/home
```

### Response (200 OK)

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

---

## 3. Buscar Página com Projeção de Campos

### Request (apenas title e images)

```bash
curl -X GET "http://localhost:3000/content/page/home?fields=title,images"
```

### Response (200 OK)

```json
{
  "slug": "home",
  "title": "Página Inicial",
  "hero": {
    "title": "Bem-vindo à Plataforma",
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
          "image": "/img/article1.jpg"
        },
        {
          "uuid": "b2b2b2b2-bbbb-cccc-dddd-222222222222",
          "slug": "article-2",
          "title": "Artigo 2",
          "image": "/img/article2.jpg"
        }
      ]
    },
    {
      "type": "grid",
      "title": "Serviços"
    }
  ],
  "meta": {
    "cached": false,
    "cache_key": "page:home:title,images",
    "ttl_ms": 300000
  }
}
```

**Nota:** `hero.subtitle` e `articles[].body` não aparecem na resposta.

---

## 4. Buscar com Bypass de Cache

### Request (fresh=true)

```bash
curl -X GET "http://localhost:3000/content/page/home?fresh=true"
```

### Response (200 OK)

```json
{
  "slug": "home",
  "title": "Página Inicial",
  "hero": { "..." },
  "sections": [ "..." ],
  "meta": {
    "cached": false,
    "cache_key": "page:home:all",
    "ttl_ms": 300000
  }
}
```

**Nota:** `meta.cached` sempre será `false` quando `fresh=true` é usado.

---

## 5. Buscar Artigo Diretamente

### Request

```bash
curl -X GET http://localhost:3000/content/page/article-1
```

### Response (404 Not Found)

```json
{
  "statusCode": 404,
  "message": "Story \"article-1\" is not a page",
  "error": "Not Found"
}
```

**Nota:** Artigos não são páginas, então retorna 404.

---

## 6. Página Inexistente

### Request

```bash
curl -X GET http://localhost:3000/content/page/nonexistent
```

### Response (404 Not Found)

```json
{
  "statusCode": 404,
  "message": "Page with slug \"nonexistent\" not found",
  "error": "Not Found"
}
```

---

## 7. Campos Inválidos

### Request

```bash
curl -X GET "http://localhost:3000/content/page/home?fields=invalid,field"
```

### Response (400 Bad Request)

```json
{
  "statusCode": 400,
  "message": "Invalid fields: invalid, field",
  "error": "Bad Request"
}
```

---

## 8. Testar Cache

### Primeira Requisição (Cache Miss)

```bash
curl -X GET http://localhost:3000/content/page/home | jq '.meta'
```

**Response:**

```json
{
  "cached": false,
  "cache_key": "page:home:all",
  "ttl_ms": 300000
}
```

### Segunda Requisição (Cache Hit)

```bash
curl -X GET http://localhost:3000/content/page/home | jq '.meta'
```

**Response:**

```json
{
  "cached": true,
  "cache_key": "page:home:all",
  "ttl_ms": 300000
}
```

---

## 9. Combinação de Parâmetros

### Request (fields + fresh)

```bash
curl -X GET "http://localhost:3000/content/page/home?fields=title,body&fresh=true"
```

### Response (200 OK)

```json
{
  "slug": "home",
  "title": "Página Inicial",
  "hero": {
    "title": "Bem-vindo à Plataforma"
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
        },
        {
          "uuid": "b2b2b2b2-bbbb-cccc-dddd-222222222222",
          "slug": "article-2",
          "title": "Artigo 2",
          "body": "Conteúdo detalhado do artigo 2"
        }
      ]
    },
    {
      "type": "grid",
      "title": "Serviços"
    }
  ],
  "meta": {
    "cached": false,
    "cache_key": "page:home:title,body",
    "ttl_ms": 300000
  }
}
```

## 📊 Campos Válidos para Projeção

| Campo      | Descrição                                  |
| ---------- | ------------------------------------------ |
| `title`    | Títulos (página, hero, sections, articles) |
| `body`     | Corpo do conteúdo (articles)               |
| `images`   | Imagens (hero, articles)                   |
| `subtitle` | Subtítulo (hero)                           |
| `items`    | Items de seções (grid)                     |

---

## 🔑 Query Parameters Disponíveis

| Parâmetro | Tipo    | Obrigatório | Descrição                    | Exemplo        |
| --------- | ------- | ----------- | ---------------------------- | -------------- |
| `fields`  | string  | Não         | Campos separados por vírgula | `title,images` |
| `fresh`   | boolean | Não         | Bypass do cache              | `true`         |
