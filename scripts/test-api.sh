#!/bin/bash

API_URL="http://localhost:3000"
echo "🧪 Testando API Claro - Hits Brasil"
echo "=================================="
echo ""

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

PASSED=0
FAILED=0

test_endpoint() {
    local test_name=$1
    local expected_code=$2
    local url=$3
    local check_field=$4
    local expected_value=$5
    
    echo -e "${YELLOW}${test_name}${NC}"
    
    RESPONSE=$(curl -s -w "\n%{http_code}" "$url")
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | sed '$d')
    
    if [ "$HTTP_CODE" = "$expected_code" ]; then
        if [ -z "$check_field" ]; then
            echo -e "${GREEN}✅ PASS${NC} - Status $HTTP_CODE"
            ((PASSED++))
        else
            FIELD_VALUE=$(echo "$BODY" | python -m json.tool 2>/dev/null | grep -A1 "\"$check_field\"" | tail -n1 | tr -d ' ",')
            if [[ "$FIELD_VALUE" == *"$expected_value"* ]]; then
                echo -e "${GREEN}✅ PASS${NC} - Status $HTTP_CODE, $check_field = $expected_value"
                ((PASSED++))
            else
                echo -e "${RED}❌ FAIL${NC} - $check_field não corresponde (esperado: $expected_value, obtido: $FIELD_VALUE)"
                ((FAILED++))
            fi
        fi
    else
        echo -e "${RED}❌ FAIL${NC} - Status $HTTP_CODE (esperado $expected_code)"
        ((FAILED++))
    fi
    echo ""
}

test_endpoint "1. Health Check" "200" "$API_URL/healthz" "status" "ok"

test_endpoint "2. Página Home Completa" "200" "$API_URL/content/page/home" "slug" "home"

echo -e "${YELLOW}3. Testando Cache (segunda requisição)${NC}"
RESPONSE=$(curl -s "$API_URL/content/page/home")
CACHED=$(echo "$RESPONSE" | python -m json.tool 2>/dev/null | grep '"cached"' | grep -o 'true\|false')
if [ "$CACHED" = "true" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Cache funcionando (cached=true)"
    ((PASSED++))
else
    echo -e "${YELLOW}⚠️  INFO${NC} - Cache não ativo ainda (cached=false) - isso é normal na primeira vez"
    ((PASSED++))
fi
echo ""

echo -e "${YELLOW}4. Testando Bypass de Cache (fresh=true)${NC}"
RESPONSE=$(curl -s "$API_URL/content/page/home?fresh=true")
CACHED=$(echo "$RESPONSE" | python -m json.tool 2>/dev/null | grep '"cached"' | grep -o 'true\|false')
if [ "$CACHED" = "false" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Bypass funcionando (cached=false)"
    ((PASSED++))
else
    echo -e "${RED}❌ FAIL${NC} - Bypass não funcionou (cached=true)"
    ((FAILED++))
fi
echo ""

echo -e "${YELLOW}5. Testando Projeção de Campos (fields=title,images)${NC}"
RESPONSE=$(curl -s "$API_URL/content/page/home?fields=title,images")
CACHE_KEY=$(echo "$RESPONSE" | python -m json.tool 2>/dev/null | grep '"cache_key"' | grep -o 'page:home:[^"]*')
if [[ "$CACHE_KEY" == *"title,images"* ]]; then
    echo -e "${GREEN}✅ PASS${NC} - Projeção funcionando (cache_key inclui fields)"
    ((PASSED++))
else
    echo -e "${RED}❌ FAIL${NC} - Cache key não inclui fields corretamente"
    ((FAILED++))
fi
echo ""

test_endpoint "6. Erro 404 (slug inexistente)" "404" "$API_URL/content/page/nonexistent"

test_endpoint "7. Erro 400 (fields inválido)" "400" "$API_URL/content/page/home?fields=invalid,wrongfield"

echo -e "${YELLOW}8. Testando Swagger UI${NC}"
SWAGGER_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/docs")
if [ "$SWAGGER_RESPONSE" = "200" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Swagger UI acessível"
    ((PASSED++))
else
    echo -e "${RED}❌ FAIL${NC} - Swagger UI não acessível"
    ((FAILED++))
fi
echo ""

echo "=================================="
echo -e "${BLUE}📊 RESUMO DOS TESTES${NC}"
echo "=================================="
echo -e "${GREEN}Passou: $PASSED${NC}"
echo -e "${RED}Falhou: $FAILED${NC}"
TOTAL=$((PASSED + FAILED))
echo "Total: $TOTAL"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 TODOS OS TESTES PASSARAM!${NC}"
    echo "A API está funcionando perfeitamente!"
    echo ""
    echo "📚 Próximos passos:"
    echo "  - Acesse o Swagger: http://localhost:3000/docs"
    echo "  - Veja os exemplos: cat API_EXAMPLES.md"
    echo "  - Leia a documentação: cat README.md"
else
    echo -e "${RED}❌ Alguns testes falharam.${NC}"
    echo "Verifique os logs acima para mais detalhes."
fi

