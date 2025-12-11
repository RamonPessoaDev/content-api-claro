.PHONY: help install dev build start test test-watch test-cov docker-up docker-down docker-logs clean

help: ## Mostra ajuda
	@echo "Comandos disponíveis:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-15s\033[0m %s\n", $$1, $$2}'

install: ## Instala dependências
	npm install

dev: ## Executa em modo desenvolvimento
	npm run dev

build: ## Compila o projeto
	npm run build

start: ## Inicia a aplicação compilada
	npm run start:prod

test: ## Executa testes
	npm run test

test-watch: ## Executa testes em modo watch
	npm run test:watch

test-cov: ## Executa testes com cobertura
	npm run test:cov

docker-up: ## Inicia containers Docker
	docker-compose up -d

docker-down: ## Para containers Docker
	docker-compose down

docker-logs: ## Mostra logs dos containers
	docker-compose logs -f

docker-build: ## Build e inicia containers
	docker-compose up --build -d

redis-dev: ## Inicia apenas Redis para desenvolvimento
	docker-compose -f docker-compose.dev.yml up -d

redis-stop: ## Para Redis de desenvolvimento
	docker-compose -f docker-compose.dev.yml down

clean: ## Remove node_modules e dist
	rm -rf node_modules dist coverage

setup: ## Setup inicial do projeto
	chmod +x scripts/setup.sh
	./scripts/setup.sh

