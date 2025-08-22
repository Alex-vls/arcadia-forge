# 🐳 Docker Setup для Arcadia Forge

## 📋 Обзор

Данный документ описывает настройку Docker окружения для разработки и развертывания Arcadia Forge.

## 🏗️ Архитектура контейнеров

### Основные сервисы
```
┌─────────────────────────────────────────────────────────────┐
│                    ARCADIA FORGE STACK                      │
└─────────────────────────┬───────────────────────────────────┘
                          │
    ┌─────────────────────┼─────────────────────┐
    │                     │                     │
┌───▼────┐         ┌──────▼──────┐        ┌────▼────┐
│Forgejo │         │ PostgreSQL │        │  Redis  │
│  Web   │         │   Database │        │  Cache  │
└────────┘         └─────────────┘        └─────────┘
    │                     │                     │
    └─────────────────────┼─────────────────────┘
                          │
    ┌─────────────────────┼─────────────────────┐
    │                     │                     │
┌───▼────┐         ┌──────▼──────┐        ┌────▼────┐
│Runner  │         │  Webhook   │        │  OIDC   │
│ CI/CD  │         │  Service   │        │ Broker  │
└────────┘         └─────────────┘        └─────────┘
```

## 🚀 Быстрый старт

### Предварительные требования
```bash
# Проверка Docker
docker --version
docker-compose --version

# Проверка доступных ресурсов
free -h
df -h
```

### Локальный запуск
```bash
# Клонирование репозитория
git clone https://github.com/veles-empire/arcadia-forge.git
cd arcadia-forge

# Создание .env файла
cp .env.example .env
# Редактирование .env с реальными значениями

# Запуск всех сервисов
docker-compose up -d

# Проверка статуса
docker-compose ps

# Просмотр логов
docker-compose logs -f forgejo
```

## 📁 Структура Docker файлов

### docker-compose.yml
```yaml
version: '3.8'

services:
  forgejo:
    image: registry.veles-empire.com/forgejo:latest
    container_name: arcadia-forge
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      - FORGEJO__database__DB_TYPE=postgres
      - FORGEJO__database__HOST=postgres:5432
      - FORGEJO__database__NAME=forge
      - FORGEJO__database__USER=forge_user
      - FORGEJO__database__PASSWD=${DB_PASSWORD}
      - FORGEJO__oauth2__ENABLED=true
      - FORGEJO__oauth2__PROVIDER=oidc
      - FORGEJO__oauth2__CLIENT_ID=${OIDC_CLIENT_ID}
      - FORGEJO__oauth2__CLIENT_SECRET=${OIDC_CLIENT_SECRET}
    volumes:
      - forgejo_data:/data
      - ./config:/app/config
    depends_on:
      - postgres
      - redis
    networks:
      - veles-empire-network
    labels:
      - "veles-empire.project=arcadia-forge"
      - "veles-empire.version=1.0.0"

  postgres:
    image: postgres:15-alpine
    container_name: arcadia-forge-db
    restart: unless-stopped
    environment:
      - POSTGRES_DB=forge
      - POSTGRES_USER=forge_user
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init-db:/docker-entrypoint-initdb.d
    networks:
      - veles-empire-network
    labels:
      - "veles-empire.project=arcadia-forge"

  redis:
    image: redis:7-alpine
    container_name: arcadia-forge-cache
    restart: unless-stopped
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data
    networks:
      - veles-empire-network
    labels:
      - "veles-empire.project=arcadia-forge"

  webhook-service:
    image: registry.veles-empire.com/arcadia-forge-webhook:latest
    container_name: arcadia-forge-webhook
    restart: unless-stopped
    environment:
      - ARCADIA_PAY_CONTRACT=${PAY_CONTRACT_ADDRESS}
      - ARCADIA_PAY_RPC_URL=${PAY_RPC_URL}
      - WEBHOOK_SECRET=${WEBHOOK_SECRET}
    networks:
      - veles-empire-network
    labels:
      - "veles-empire.project=arcadia-forge"

  oidc-broker:
    image: registry.veles-empire.com/arcadia-id-broker:latest
    container_name: arcadia-forge-oidc
    restart: unless-stopped
    environment:
      - ARCADIA_ID_URL=${ARCADIA_ID_URL}
      - CLIENT_ID=${OIDC_CLIENT_ID}
      - CLIENT_SECRET=${OIDC_CLIENT_SECRET}
    networks:
      - veles-empire-network
    labels:
      - "veles-empire.project=arcadia-forge"

volumes:
  forgejo_data:
    driver: local
  postgres_data:
    driver: local
  redis_data:
    driver: local

networks:
  veles-empire-network:
    external: true
```

### .env файл
```bash
# База данных
DB_PASSWORD=secure_password_here
DB_HOST=postgres
DB_PORT=5432
DB_NAME=forge
DB_USER=forge_user

# OIDC настройки
OIDC_CLIENT_ID=forge
OIDC_CLIENT_SECRET=your_oidc_secret_here
ARCADIA_ID_URL=https://id.veles-empire.com

# Arcadia Pay интеграция
PAY_CONTRACT_ADDRESS=0x1234567890abcdef...
PAY_RPC_URL=https://api.arcadia.su
WEBHOOK_SECRET=your_webhook_secret_here

# NFT контракт
NFT_CONTRACT_ADDRESS=0xabcdef1234567890...

# Мониторинг
PROMETHEUS_URL=http://prometheus:9090
GRAFANA_URL=http://grafana:3000
LOKI_URL=http://loki:3100

# Безопасность
JWT_SECRET=your_jwt_secret_here
SESSION_SECRET=your_session_secret_here
```

## 🔧 Конфигурация сервисов

### Forgejo конфигурация
```ini
# config/app.ini
[server]
DOMAIN = forge.veles-empire.com
ROOT_URL = https://forge.veles-empire.com/
HTTP_ADDR = 0.0.0.0:3000

[database]
DB_TYPE = postgres
HOST = postgres:5432
NAME = forge
USER = forge_user
PASSWD = %(DB_PASSWORD)s

[oauth2]
ENABLED = true
PROVIDER = oidc
CLIENT_ID = %(OIDC_CLIENT_ID)s
CLIENT_SECRET = %(OIDC_CLIENT_SECRET)s
OPENID_CONNECT_AUTO_DISCOVERY = true
OPENID_CONNECT_SCOPES = openid profile email

[security]
INSTALL_LOCK = true
SECRET_KEY = %(JWT_SECRET)s

[service]
DISABLE_REGISTRATION = true
REQUIRE_SIGNIN_VIEW = false

[repository]
ROOT = /data/git/repositories
SCRIPT_TYPE = bash

[server]
ENABLE_GZIP = true
```

### PostgreSQL инициализация
```sql
-- init-db/01-init.sql
CREATE DATABASE forge;
CREATE USER forge_user WITH PASSWORD 'secure_password_here';
GRANT ALL PRIVILEGES ON DATABASE forge TO forge_user;

-- Создание расширений
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
```

## 🚀 Команды управления

### Основные команды
```bash
# Запуск всех сервисов
docker-compose up -d

# Остановка всех сервисов
docker-compose down

# Перезапуск конкретного сервиса
docker-compose restart forgejo

# Просмотр логов
docker-compose logs -f forgejo
docker-compose logs -f postgres
docker-compose logs -f redis

# Проверка статуса
docker-compose ps

# Обновление образов
docker-compose pull
docker-compose up -d
```

### Команды разработки
```bash
# Сборка образа
docker build -t arcadia-forge:latest .

# Запуск в режиме разработки
docker-compose -f docker-compose.dev.yml up -d

# Тестирование
docker-compose -f docker-compose.test.yml up --abort-on-container-exit

# Очистка
docker-compose down -v
docker system prune -f
```

## 📊 Мониторинг

### Prometheus метрики
```yaml
# prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'arcadia-forge'
    static_configs:
      - targets: ['forgejo:3000']
    metrics_path: '/metrics'
    scrape_interval: 30s

  - job_name: 'postgres'
    static_configs:
      - targets: ['postgres:5432']

  - job_name: 'redis'
    static_configs:
      - targets: ['redis:6379']
```

### Grafana дашборды
- **Forge Overview** - общий обзор сервиса
- **Database Performance** - производительность БД
- **Cache Metrics** - метрики Redis
- **Webhook Activity** - активность вебхуков

## 🔒 Безопасность

### Сетевые политики
```yaml
# network-policy.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: arcadia-forge-policy
spec:
  podSelector:
    matchLabels:
      app: arcadia-forge
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: nginx-ingress
      ports:
        - protocol: TCP
          port: 3000
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: postgres
      ports:
        - protocol: TCP
          port: 5432
```

### Сканирование уязвимостей
```bash
# Сканирование образа
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy image registry.veles-empire.com/forgejo:latest

# Сканирование зависимостей
docker run --rm -v $(pwd):/app aquasec/trivy fs /app
```

## 🔄 CI/CD интеграция

### GitHub Actions
```yaml
# .github/workflows/docker.yml
name: Docker Build and Push

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v2
      
      - name: Login to Registry
        uses: docker/login-action@v2
        with:
          registry: registry.veles-empire.com
          username: ${{ secrets.REGISTRY_USERNAME }}
          password: ${{ secrets.REGISTRY_PASSWORD }}
      
      - name: Build and push
        uses: docker/build-push-action@v4
        with:
          context: .
          push: true
          tags: |
            registry.veles-empire.com/arcadia-forge:latest
            registry.veles-empire.com/arcadia-forge:${{ github.sha }}
```

## 🐛 Отладка

### Частые проблемы
1. **Проблемы с подключением к БД**
   ```bash
   docker-compose logs postgres
   docker exec -it arcadia-forge-db psql -U forge_user -d forge
   ```

2. **Проблемы с Redis**
   ```bash
   docker-compose logs redis
   docker exec -it arcadia-forge-cache redis-cli ping
   ```

3. **Проблемы с OIDC**
   ```bash
   docker-compose logs oidc-broker
   curl -I https://id.veles-empire.com/.well-known/openid_configuration
   ```

### Полезные команды
```bash
# Проверка сетевого подключения
docker network ls
docker network inspect veles-empire-network

# Проверка ресурсов
docker stats

# Очистка неиспользуемых ресурсов
docker system prune -a

# Экспорт/импорт данных
docker exec arcadia-forge-db pg_dump -U forge_user forge > backup.sql
docker exec -i arcadia-forge-db psql -U forge_user forge < backup.sql
```

## 📚 Дополнительные ресурсы

### Документация
- [Forgejo Documentation](https://forgejo.org/docs/)
- [Docker Compose Reference](https://docs.docker.com/compose/)
- [PostgreSQL Docker](https://hub.docker.com/_/postgres)
- [Redis Docker](https://hub.docker.com/_/redis)

### Полезные ссылки
- **Registry**: https://registry.veles-empire.com
- **Documentation**: https://docs.veles-empire.com/arcadia-forge
- **Issues**: https://github.com/veles-empire/arcadia-forge/issues

---

**Цель**: Обеспечить простое и надежное развертывание Arcadia Forge через Docker! 🐳

**Дата создания**: 19 августа 2025  
**Версия**: 1.0  
**Ответственный**: VELES EMPIRE DevOps Team
