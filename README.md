# Arcadia Forge — собственный Git-хаб (Forgejo/Gitea) с ACD-баунти и NFT-бейджами

## Описание

Приватный/публичный хостинг репозиториев, Issues/PR, Actions-раннеры. Интеграция с ACD: баунти/гранты (escrow), Proof-of-Contrib NFT-бейджи, платные приватные репозитории за ACD.

## Архитектура

### Компоненты
- **Web/UI**: Forgejo (форк Gitea)
- **Auth**: OIDC через Arcadia ID
- **CI**: Actions-раннеры
- **Контракты**: escrow (milestone payouts), nft-badges
- **Интеграции**: Arcadia Grants, Arcadia Pay, Arcadia Names

### Ключевые сервисы
- Forgejo instance
- OIDC broker
- Escrow smart contract
- NFT badge contract
- Webhook service
- CI/CD runners

### Протоколы
- Git over HTTPS/SSH
- OIDC/OAuth2
- WebSocket для real-time уведомлений
- REST API для интеграций

## Интеграции с экосистемой

### Arcadia ID
- Единый логин через подпись кошельком
- SSO во все проекты экосистемы
- Verifiable credentials для разработчиков

### Arcadia Pay
- Оплата приватных репозиториев
- Выплаты по баунти через escrow
- Интеграция с кошельком

### Arcadia Grants
- Автоматическое создание баунти из грантов
- Отслеживание прогресса через вебхуки
- Автоматические выплаты при merge PR

### Arcadia Names
- Привязка репозиториев к именным хэндлам
- @username.acd для профилей разработчиков

## Дорожная карта разработки

### MVP (2 недели)
- [ ] Деплой Forgejo на k8s
- [ ] Настройка SSO через Arcadia ID
- [ ] Создание шаблонов репозиториев
- [ ] Настройка CI/CD раннеров
- [ ] Базовые вебхуки

### V1 (2 недели)
- [ ] Разработка escrow контракта
- [ ] Интеграция вебхуков merge→payout
- [ ] Система NFT-бейджей
- [ ] Интеграция с Arcadia Grants
- [ ] Платные приватные репозитории

### V2 (2 недели)
- [ ] Маркетплейс задач
- [ ] Расширенная система бейджей
- [ ] Аналитика и метрики
- [ ] Мобильное приложение

## Стандарты

### Авторизация
- OIDC через Arcadia ID
- Подпись кошельком для критических операций
- Role-based access control

### Платежи
- Arcadia Pay для всех транзакций
- Escrow контракты для баунти
- Автоматические выплаты

### CI/CD
- Helm charts для деплоя
- Argo CD для GitOps
- Container registry на registry.veles-empire.com

### Observability
- Prometheus метрики
- Grafana дашборды
- Loki логи
- Tempo трейсы

## Старт для разработчика

### Локальный запуск
```bash
# Клонирование
git clone https://github.com/veles-empire/arcadia-forge
cd arcadia-forge

# Запуск через docker-compose
docker-compose up -d
```

### Окружения
- **Development**: localhost:3000
- **Staging**: forge-staging.veles-empire.com
- **Production**: forge.veles-empire.com

### Переменные окружения
```bash
# OIDC настройки
OIDC_CLIENT_ID=forge
OIDC_CLIENT_SECRET=your_secret
OIDC_ISSUER_URL=https://id.arcadia.su

# База данных
DB_HOST=postgres
DB_PORT=5432
DB_NAME=forge
DB_USER=forge_user
DB_PASSWORD=secure_password

# Arcadia Pay интеграция
PAY_CONTRACT_ADDRESS=0x...
PAY_RPC_URL=https://api.arcadia.su
PAY_WEBHOOK_SECRET=webhook_secret

# NFT контракт
NFT_CONTRACT_ADDRESS=0x...
```

### Команды
```bash
# Запуск миграций
forge migrate

# Создание админа
forge admin create

# Проверка статуса
forge status
```

## Задачи первого спринта

### Чеклист MVP
- [ ] Деплой Forgejo на k8s кластер
- [ ] Настройка OIDC провайдера
- [ ] Создание базовых шаблонов репозиториев
- [ ] Настройка CI/CD раннеров
- [ ] Реализация базовых вебхуков
- [ ] Интеграция с Arcadia ID
- [ ] Настройка мониторинга и логирования
- [ ] Документация для разработчиков

## Метрики успешности

### SLO
- Время отклика UI: < 200ms
- Время создания репозитория: < 5s
- Время выполнения CI/CD: < 10min
- Uptime: > 99.9%

### Пользовательские метрики
- Количество активных репозиториев
- Количество активных контрибьюторов
- Количество закрытых баунти
- Оборот ACD через платформу
- Конверсия баунти → выполненные задачи

## Безопасность и риски

### Безопасность
- Ограничение прав доступа по ролям
- Обязательная подпись коммитов
- Регулярные бэкапы базы данных
- WAF на ingress контроллере
- Сканирование уязвимостей в образах

### Риски
- **Технические**: зависимость от Arcadia blockchain
- **Бизнес**: конкуренция с GitHub/GitLab
- **Регуляторные**: соответствие требованиям к escrow
- **Операционные**: масштабирование при росте

## Контакты/ответственные

- **Технический лид**: [TBD]
- **Product Owner**: [TBD]
- **DevOps**: [TBD]
- **Security**: [TBD]

### Каналы связи
- **Slack**: #arcadia-forge
- **Email**: forge@veles-empire.com
- **Issues**: https://github.com/veles-empire/arcadia-forge/issues
