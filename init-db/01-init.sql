-- Создание базы данных и пользователя
CREATE DATABASE forge;
CREATE USER forge_user WITH PASSWORD 'secure_password_here';
GRANT ALL PRIVILEGES ON DATABASE forge TO forge_user;

-- Создание расширений
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Подключение к базе данных forge
\c forge;

-- Создание таблиц для Arcadia Forge расширений
CREATE TABLE IF NOT EXISTS arcadia_bounties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    repo_id BIGINT NOT NULL,
    issue_id BIGINT NOT NULL,
    amount DECIMAL(20,8) NOT NULL,
    currency VARCHAR(10) DEFAULT 'ACD',
    creator_address VARCHAR(42) NOT NULL,
    assignee_address VARCHAR(42),
    status VARCHAR(20) DEFAULT 'open',
    contract_address VARCHAR(42),
    transaction_hash VARCHAR(66),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS arcadia_badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id BIGINT NOT NULL,
    badge_type VARCHAR(50) NOT NULL,
    badge_level INTEGER DEFAULT 1,
    token_id BIGINT,
    contract_address VARCHAR(42),
    metadata_uri TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS arcadia_migrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_platform VARCHAR(20) NOT NULL,
    source_repo VARCHAR(255) NOT NULL,
    target_repo VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    progress INTEGER DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- Индексы для производительности
CREATE INDEX idx_bounties_repo_issue ON arcadia_bounties(repo_id, issue_id);
CREATE INDEX idx_bounties_creator ON arcadia_bounties(creator_address);
CREATE INDEX idx_bounties_status ON arcadia_bounties(status);
CREATE INDEX idx_badges_user ON arcadia_badges(user_id);
CREATE INDEX idx_badges_type ON arcadia_badges(badge_type);
CREATE INDEX idx_migrations_status ON arcadia_migrations(status);
