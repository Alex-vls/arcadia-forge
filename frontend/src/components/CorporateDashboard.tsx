import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

interface Organization {
  id: string;
  name: string;
  description: string;
  avatar: string;
  memberCount: number;
  repoCount: number;
  createdAt: string;
  plan: 'free' | 'pro' | 'enterprise';
}

interface Team {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  permissions: string[];
}

interface Repository {
  id: string;
  name: string;
  description: string;
  isPrivate: boolean;
  lastActivity: string;
  starCount: number;
  forkCount: number;
  size: number;
}

interface CorporateDashboardProps {
  userAddress: string;
}

const CorporateDashboard: React.FC<CorporateDashboardProps> = ({ userAddress }) => {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadCorporateData();
  }, [userAddress]);

  const loadCorporateData = async () => {
    try {
      setLoading(true);
      
      // Имитация загрузки данных
      const mockOrgs: Organization[] = [
        {
          id: '1',
          name: 'Acme Corp',
          description: 'Крупная технологическая компания',
          avatar: '/avatars/acme.png',
          memberCount: 150,
          repoCount: 45,
          createdAt: '2023-01-15',
          plan: 'enterprise'
        },
        {
          id: '2',
          name: 'Startup Inc',
          description: 'Инновационный стартап',
          avatar: '/avatars/startup.png',
          memberCount: 25,
          repoCount: 12,
          createdAt: '2024-03-20',
          plan: 'pro'
        }
      ];

      const mockTeams: Team[] = [
        {
          id: '1',
          name: 'Frontend Team',
          description: 'Команда фронтенд разработки',
          memberCount: 8,
          permissions: ['read', 'write', 'admin']
        },
        {
          id: '2',
          name: 'Backend Team',
          description: 'Команда бэкенд разработки',
          memberCount: 6,
          permissions: ['read', 'write']
        },
        {
          id: '3',
          name: 'DevOps Team',
          description: 'Команда DevOps и инфраструктуры',
          memberCount: 4,
          permissions: ['read', 'write', 'admin', 'deploy']
        }
      ];

      const mockRepos: Repository[] = [
        {
          id: '1',
          name: 'web-app',
          description: 'Основное веб-приложение',
          isPrivate: true,
          lastActivity: '2024-01-15T10:30:00Z',
          starCount: 15,
          forkCount: 3,
          size: 1024 * 1024 * 50 // 50MB
        },
        {
          id: '2',
          name: 'api-service',
          description: 'REST API сервис',
          isPrivate: true,
          lastActivity: '2024-01-14T16:45:00Z',
          starCount: 8,
          forkCount: 1,
          size: 1024 * 1024 * 25 // 25MB
        },
        {
          id: '3',
          name: 'mobile-app',
          description: 'Мобильное приложение',
          isPrivate: false,
          lastActivity: '2024-01-13T09:15:00Z',
          starCount: 23,
          forkCount: 7,
          size: 1024 * 1024 * 75 // 75MB
        }
      ];

      setOrganizations(mockOrgs);
      setTeams(mockTeams);
      setRepositories(mockRepos);
    } catch (err) {
      console.error('Error loading corporate data:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  const getPlanColor = (plan: string) => {
    const colors = {
      free: 'bg-gray-100 text-gray-800',
      pro: 'bg-blue-100 text-blue-800',
      enterprise: 'bg-purple-100 text-purple-800'
    };
    return colors[plan as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getPlanText = (plan: string) => {
    const texts = {
      free: 'Бесплатный',
      pro: 'Профессиональный',
      enterprise: 'Корпоративный'
    };
    return texts[plan as keyof typeof texts] || plan;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          🏢 Корпоративная панель
        </h2>
        <p className="text-gray-600">
          Управление организациями, командами и репозиториями
        </p>
      </div>

      {/* Навигация */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', name: 'Обзор', icon: '📊' },
            { id: 'organizations', name: 'Организации', icon: '🏢' },
            { id: 'teams', name: 'Команды', icon: '👥' },
            { id: 'repositories', name: 'Репозитории', icon: '📁' },
            { id: 'analytics', name: 'Аналитика', icon: '📈' },
            { id: 'settings', name: 'Настройки', icon: '⚙️' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors duration-200 ${
                activeTab === tab.id
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Контент вкладок */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Статистика */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <span className="text-2xl">🏢</span>
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">{organizations.length}</div>
                  <div className="text-sm text-gray-600">Организаций</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg">
                  <span className="text-2xl">👥</span>
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">{teams.length}</div>
                  <div className="text-sm text-gray-600">Команд</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <span className="text-2xl">📁</span>
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">{repositories.length}</div>
                  <div className="text-sm text-gray-600">Репозиториев</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <span className="text-2xl">👤</span>
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">
                    {organizations.reduce((sum, org) => sum + org.memberCount, 0)}
                  </div>
                  <div className="text-sm text-gray-600">Участников</div>
                </div>
              </div>
            </div>
          </div>

          {/* Последняя активность */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">📈 Последняя активность</h3>
            <div className="space-y-4">
              {repositories.slice(0, 5).map((repo) => (
                <div key={repo.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-lg">📁</span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{repo.name}</div>
                      <div className="text-sm text-gray-600">
                        Последняя активность: {formatDate(repo.lastActivity)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">{repo.starCount} ⭐</div>
                    <div className="text-sm text-gray-600">{repo.forkCount} 🔀</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'organizations' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">🏢 Организации</h3>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200">
              ➕ Создать организацию
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {organizations.map((org) => (
              <div key={org.id} className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">🏢</span>
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">{org.name}</h4>
                      <p className="text-gray-600 text-sm">{org.description}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPlanColor(org.plan)}`}>
                    {getPlanText(org.plan)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-gray-900">{org.memberCount}</div>
                    <div className="text-sm text-gray-600">Участников</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-gray-900">{org.repoCount}</div>
                    <div className="text-sm text-gray-600">Репозиториев</div>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200">
                    👁️ Просмотреть
                  </button>
                  <button className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition-colors duration-200">
                    ⚙️ Настройки
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'teams' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">👥 Команды</h3>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200">
              ➕ Создать команду
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {teams.map((team) => (
              <div key={team.id} className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">👥</span>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">{team.name}</h4>
                    <p className="text-gray-600 text-sm">{team.description}</p>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="text-sm text-gray-600 mb-2">Участников: {team.memberCount}</div>
                  <div className="flex flex-wrap gap-1">
                    {team.permissions.map((permission) => (
                      <span
                        key={permission}
                        className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full"
                      >
                        {permission}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200">
                    👁️ Просмотреть
                  </button>
                  <button className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition-colors duration-200">
                    ⚙️ Управление
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'repositories' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">📁 Репозитории</h3>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200">
              ➕ Создать репозиторий
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Репозиторий
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Последняя активность
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Размер
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Статистика
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Действия
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {repositories.map((repo) => (
                    <tr key={repo.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                            <span className="text-sm">📁</span>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{repo.name}</div>
                            <div className="text-sm text-gray-500">{repo.description}</div>
                            <div className="flex items-center space-x-2 mt-1">
                              {repo.isPrivate ? (
                                <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">🔒 Приватный</span>
                              ) : (
                                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">🌐 Публичный</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(repo.lastActivity)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatBytes(repo.size)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-4 text-sm text-gray-500">
                          <span>{repo.starCount} ⭐</span>
                          <span>{repo.forkCount} 🔀</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button className="text-blue-600 hover:text-blue-900">👁️</button>
                          <button className="text-gray-600 hover:text-gray-900">⚙️</button>
                          <button className="text-red-600 hover:text-red-900">🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-gray-900">📈 Аналитика</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Активность по дням</h4>
              <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                <span className="text-gray-500">📊 График активности</span>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Распределение по языкам</h4>
              <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                <span className="text-gray-500">🍕 Круговая диаграмма</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Топ контрибьюторов</h4>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((rank) => (
                <div key={rank} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-sm font-bold">{rank}</span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">Пользователь {rank}</div>
                      <div className="text-sm text-gray-600">{Math.floor(Math.random() * 100) + 50} коммитов</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">{Math.floor(Math.random() * 20) + 5} репозиториев</div>
                    <div className="text-sm text-gray-600">{Math.floor(Math.random() * 1000) + 100} ⭐</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-gray-900">⚙️ Настройки</h3>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Корпоративные настройки</h4>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  SSO провайдер
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>SAML</option>
                  <option>OIDC</option>
                  <option>LDAP</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Лимит репозиториев
                </label>
                <input
                  type="number"
                  defaultValue="100"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Лимит участников
                </label>
                <input
                  type="number"
                  defaultValue="500"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="audit-log"
                  defaultChecked
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="audit-log" className="ml-2 block text-sm text-gray-900">
                  Включить аудит лог
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="backup"
                  defaultChecked
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="backup" className="ml-2 block text-sm text-gray-900">
                  Автоматическое резервное копирование
                </label>
              </div>

              <button className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200">
                💾 Сохранить настройки
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CorporateDashboard;
