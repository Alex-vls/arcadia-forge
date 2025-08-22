import React, { useState } from 'react';
import { ethers } from 'ethers';

interface MigrationRequest {
  sourcePlatform: 'github' | 'gitlab';
  sourceRepo: string;
  targetRepo: string;
  token: string;
}

interface MigrationStatus {
  id: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  progress: number;
  errorMessage?: string;
}

const MigrationTool: React.FC = () => {
  const [migration, setMigration] = useState<MigrationRequest>({
    sourcePlatform: 'github',
    sourceRepo: '',
    targetRepo: '',
    token: ''
  });
  
  const [migrationStatus, setMigrationStatus] = useState<MigrationStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (field: keyof MigrationRequest, value: string) => {
    setMigration(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = (): boolean => {
    if (!migration.sourceRepo.trim()) {
      setError('Укажите исходный репозиторий');
      return false;
    }
    
    if (!migration.targetRepo.trim()) {
      setError('Укажите целевой репозиторий');
      return false;
    }
    
    if (!migration.token.trim()) {
      setError('Укажите токен доступа');
      return false;
    }

    setError(null);
    return true;
  };

  const startMigration = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/migrate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(migration),
      });

      if (!response.ok) {
        throw new Error('Ошибка запуска миграции');
      }

      const result = await response.json();
      setMigrationStatus({
        id: result.migration_id,
        status: 'pending',
        progress: 0
      });

      // Начинаем отслеживание статуса
      pollMigrationStatus(result.migration_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Неизвестная ошибка');
    } finally {
      setLoading(false);
    }
  };

  const pollMigrationStatus = async (migrationId: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/migrate/${migrationId}`);
        if (response.ok) {
          const status: MigrationStatus = await response.json();
          setMigrationStatus(status);
          
          if (status.status === 'completed' || status.status === 'failed') {
            clearInterval(pollInterval);
          }
        }
      } catch (err) {
        console.error('Ошибка получения статуса миграции:', err);
      }
    }, 2000); // Опрос каждые 2 секунды
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'in_progress': return '🔄';
      case 'completed': return '✅';
      case 'failed': return '❌';
      default: return '❓';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600';
      case 'in_progress': return 'text-blue-600';
      case 'completed': return 'text-green-600';
      case 'failed': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Ожидание';
      case 'in_progress': return 'В процессе';
      case 'completed': return 'Завершено';
      case 'failed': return 'Ошибка';
      default: return 'Неизвестно';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          🚀 Миграция репозитория
        </h2>
        <p className="text-gray-600">
          Перенесите ваш проект с GitHub или GitLab в Arcadia Forge
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Платформа источника */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Платформа источника
            </label>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="platform"
                  value="github"
                  checked={migration.sourcePlatform === 'github'}
                  onChange={(e) => handleInputChange('sourcePlatform', e.target.value as 'github' | 'gitlab')}
                  className="mr-2"
                />
                <span className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z" clipRule="evenodd" />
                  </svg>
                  GitHub
                </span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="platform"
                  value="gitlab"
                  checked={migration.sourcePlatform === 'gitlab'}
                  onChange={(e) => handleInputChange('sourcePlatform', e.target.value as 'github' | 'gitlab')}
                  className="mr-2"
                />
                <span className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M18.384,7.115h-1.676V5.207c0-0.391-0.317-0.708-0.708-0.708H4c-0.391,0-0.708,0.317-0.708,0.708v1.908H1.616 C1.225,7.115,0.908,7.432,0.908,7.823v8.561c0,0.391,0.317,0.708,0.708,0.708h16.768c0.391,0,0.708-0.317,0.708-0.708V7.823 C17.676,7.432,17.359,7.115,18.384,7.115z M4.708,5.915h10.584v1.2H4.708V5.915z M16.676,15.384H3.324V8.623h1.676v1.908 c0,0.391,0.317,0.708,0.708,0.708h10.584c0.391,0,0.708-0.317,0.708-0.708V8.623h1.676V15.384z"/>
                  </svg>
                  GitLab
                </span>
              </label>
            </div>
          </div>

          {/* Токен доступа */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Токен доступа
            </label>
            <input
              type="password"
              value={migration.token}
              onChange={(e) => handleInputChange('token', e.target.value)}
              placeholder={migration.sourcePlatform === 'github' ? 'GitHub Personal Access Token' : 'GitLab Access Token'}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Исходный репозиторий */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Исходный репозиторий
          </label>
          <input
            type="text"
            value={migration.sourceRepo}
            onChange={(e) => handleInputChange('sourceRepo', e.target.value)}
            placeholder={migration.sourcePlatform === 'github' ? 'owner/repository' : 'Project ID или owner/repository'}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            {migration.sourcePlatform === 'github' 
              ? 'Формат: username/repository или organization/repository'
              : 'Формат: Project ID или username/repository'
            }
          </p>
        </div>

        {/* Целевой репозиторий */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Целевой репозиторий
          </label>
          <input
            type="text"
            value={migration.targetRepo}
            onChange={(e) => handleInputChange('targetRepo', e.target.value)}
            placeholder="username/repository"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            Имя репозитория в Arcadia Forge
          </p>
        </div>

        {/* Кнопка запуска */}
        <div className="mt-6">
          <button
            onClick={startMigration}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Запуск миграции...
              </span>
            ) : (
              '🚀 Начать миграцию'
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <strong>Ошибка:</strong> {error}
          </div>
        )}
      </div>

      {/* Статус миграции */}
      {migrationStatus && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Статус миграции
          </h3>
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <span className="text-2xl mr-3">{getStatusIcon(migrationStatus.status)}</span>
              <div>
                <div className={`font-medium ${getStatusColor(migrationStatus.status)}`}>
                  {getStatusText(migrationStatus.status)}
                </div>
                <div className="text-sm text-gray-500">
                  ID: {migrationStatus.id}
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-lg font-semibold text-gray-900">
                {migrationStatus.progress}%
              </div>
              <div className="text-sm text-gray-500">Прогресс</div>
            </div>
          </div>

          {/* Прогресс бар */}
          <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all duration-500"
              style={{ width: `${migrationStatus.progress}%` }}
            ></div>
          </div>

          {migrationStatus.errorMessage && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              <strong>Ошибка миграции:</strong> {migrationStatus.errorMessage}
            </div>
          )}

          {migrationStatus.status === 'completed' && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
              <strong>Успешно!</strong> Миграция завершена. Репозиторий доступен в Arcadia Forge.
            </div>
          )}
        </div>
      )}

      {/* Инструкции */}
      <div className="mt-8 bg-blue-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          📋 Инструкции по миграции
        </h3>
        
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">GitHub</h4>
            <ol className="list-decimal list-inside text-sm text-gray-600 space-y-1">
              <li>Создайте Personal Access Token в настройках GitHub</li>
              <li>Укажите формат репозитория: username/repository</li>
              <li>Миграция включает код, issues, pull requests и wiki</li>
            </ol>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-900 mb-2">GitLab</h4>
            <ol className="list-decimal list-inside text-sm text-gray-600 space-y-1">
              <li>Создайте Access Token в настройках GitLab</li>
              <li>Укажите Project ID или username/repository</li>
              <li>Миграция включает код, issues, merge requests и wiki</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MigrationTool;
