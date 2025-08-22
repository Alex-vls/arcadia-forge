import React, { useState, useEffect } from 'react';

interface Runner {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'busy';
  platform: 'linux' | 'windows' | 'macos';
  architecture: 'x86_64' | 'arm64';
  tags: string[];
  lastSeen: string;
  currentJob?: Job;
  totalJobs: number;
  uptime: number;
}

interface Job {
  id: string;
  name: string;
  status: 'running' | 'success' | 'failed' | 'cancelled';
  startedAt: string;
  duration?: number;
  progress: number;
}

interface CICDRunnerProps {
  userAddress: string;
}

const CICDRunner: React.FC<CICDRunnerProps> = ({ userAddress }) => {
  const [runners, setRunners] = useState<Runner[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showOffline, setShowOffline] = useState(true);

  useEffect(() => {
    loadRunners();
    loadJobs();
  }, [userAddress]);

  const loadRunners = async () => {
    try {
      setLoading(true);
      
      // Имитация загрузки данных
      const mockRunners: Runner[] = [
        {
          id: '1',
          name: 'Linux Runner 1',
          status: 'online',
          platform: 'linux',
          architecture: 'x86_64',
          tags: ['linux', 'docker', 'node'],
          lastSeen: new Date().toISOString(),
          totalJobs: 1250,
          uptime: 99.8,
          currentJob: {
            id: 'job-1',
            name: 'Build and Test',
            status: 'running',
            startedAt: new Date(Date.now() - 300000).toISOString(), // 5 минут назад
            progress: 65
          }
        },
        {
          id: '2',
          name: 'Windows Runner 1',
          status: 'busy',
          platform: 'windows',
          architecture: 'x86_64',
          tags: ['windows', 'dotnet', 'powershell'],
          lastSeen: new Date().toISOString(),
          totalJobs: 890,
          uptime: 98.5,
          currentJob: {
            id: 'job-2',
            name: 'Unit Tests',
            status: 'running',
            startedAt: new Date(Date.now() - 120000).toISOString(), // 2 минуты назад
            progress: 85
          }
        },
        {
          id: '3',
          name: 'macOS Runner 1',
          status: 'online',
          platform: 'macos',
          architecture: 'x86_64',
          tags: ['macos', 'ios', 'swift'],
          lastSeen: new Date().toISOString(),
          totalJobs: 567,
          uptime: 99.2
        },
        {
          id: '4',
          name: 'ARM64 Runner 1',
          status: 'offline',
          platform: 'linux',
          architecture: 'arm64',
          tags: ['linux', 'arm64', 'docker'],
          lastSeen: new Date(Date.now() - 3600000).toISOString(), // 1 час назад
          totalJobs: 234,
          uptime: 95.1
        }
      ];

      setRunners(mockRunners);
    } catch (err) {
      console.error('Error loading runners:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadJobs = async () => {
    try {
      const mockJobs: Job[] = [
        {
          id: 'job-1',
          name: 'Build and Test',
          status: 'running',
          startedAt: new Date(Date.now() - 300000).toISOString(),
          progress: 65
        },
        {
          id: 'job-2',
          name: 'Unit Tests',
          status: 'running',
          startedAt: new Date(Date.now() - 120000).toISOString(),
          progress: 85
        },
        {
          id: 'job-3',
          name: 'Integration Tests',
          status: 'success',
          startedAt: new Date(Date.now() - 600000).toISOString(),
          duration: 180,
          progress: 100
        },
        {
          id: 'job-4',
          name: 'Deploy to Staging',
          status: 'failed',
          startedAt: new Date(Date.now() - 900000).toISOString(),
          duration: 45,
          progress: 100
        }
      ];

      setJobs(mockJobs);
    } catch (err) {
      console.error('Error loading jobs:', err);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      online: 'bg-green-100 text-green-800',
      offline: 'bg-red-100 text-red-800',
      busy: 'bg-yellow-100 text-yellow-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status: string) => {
    const texts = {
      online: 'Онлайн',
      offline: 'Офлайн',
      busy: 'Занят'
    };
    return texts[status as keyof typeof texts] || status;
  };

  const getPlatformIcon = (platform: string) => {
    const icons = {
      linux: '🐧',
      windows: '🪟',
      macos: '🍎'
    };
    return icons[platform as keyof typeof icons] || '💻';
  };

  const getJobStatusColor = (status: string) => {
    const colors = {
      running: 'bg-blue-100 text-blue-800',
      success: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getJobStatusText = (status: string) => {
    const texts = {
      running: 'Выполняется',
      success: 'Успешно',
      failed: 'Ошибка',
      cancelled: 'Отменено'
    };
    return texts[status as keyof typeof texts] || status;
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('ru-RU');
  };

  const filteredRunners = runners.filter(runner => {
    if (filter !== 'all' && runner.platform !== filter) return false;
    if (!showOffline && runner.status === 'offline') return false;
    return true;
  });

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
          ⚡ CI/CD Раннеры
        </h2>
        <p className="text-gray-600">
          Управление и мониторинг CI/CD раннеров
        </p>
      </div>

      {/* Фильтры */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Платформа
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Все платформы</option>
              <option value="linux">Linux</option>
              <option value="windows">Windows</option>
              <option value="macos">macOS</option>
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={showOffline}
                onChange={(e) => setShowOffline(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Показать офлайн раннеры</span>
            </label>
          </div>

          <div className="flex items-end">
            <button
              onClick={loadRunners}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200"
            >
              🔄 Обновить
            </button>
          </div>

          <div className="flex items-end">
            <button className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors duration-200">
              ➕ Добавить раннер
            </button>
          </div>
        </div>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{runners.length}</div>
          <div className="text-sm text-gray-600">Всего раннеров</div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-600">
            {runners.filter(r => r.status === 'online').length}
          </div>
          <div className="text-sm text-gray-600">Онлайн</div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-4 text-center">
          <div className="text-2xl font-bold text-yellow-600">
            {runners.filter(r => r.status === 'busy').length}
          </div>
          <div className="text-sm text-gray-600">Заняты</div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-4 text-center">
          <div className="text-2xl font-bold text-purple-600">
            {jobs.filter(j => j.status === 'running').length}
          </div>
          <div className="text-sm text-gray-600">Активных задач</div>
        </div>
      </div>

      {/* Список раннеров */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {filteredRunners.map((runner) => (
          <div
            key={runner.id}
            className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="text-3xl">{getPlatformIcon(runner.platform)}</div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{runner.name}</h3>
                    <p className="text-sm text-gray-600">
                      {runner.platform} • {runner.architecture}
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(runner.status)}`}>
                  {getStatusText(runner.status)}
                </span>
              </div>

              {/* Теги */}
              <div className="flex flex-wrap gap-2 mb-4">
                {runner.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Статистика */}
              <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                <div className="text-center">
                  <div className="font-semibold text-gray-900">{runner.totalJobs}</div>
                  <div className="text-gray-600">Задач</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-900">{runner.uptime}%</div>
                  <div className="text-gray-600">Аптайм</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-900">
                    {formatTime(runner.lastSeen)}
                  </div>
                  <div className="text-gray-600">Последний раз</div>
                </div>
              </div>

              {/* Текущая задача */}
              {runner.currentJob && (
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">Текущая задача</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getJobStatusColor(runner.currentJob.status)}`}>
                      {getJobStatusText(runner.currentJob.status)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{runner.currentJob.name}</p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${runner.currentJob.progress}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>{runner.currentJob.progress}%</span>
                    <span>Начато: {formatTime(runner.currentJob.startedAt)}</span>
                  </div>
                </div>
              )}

              {/* Действия */}
              <div className="flex space-x-3">
                <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200">
                  👁️ Детали
                </button>
                {runner.status === 'offline' && (
                  <button className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors duration-200">
                    🔌 Включить
                  </button>
                )}
                {runner.status === 'online' && (
                  <button className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition-colors duration-200">
                    🔌 Выключить
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Активные задачи */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">🔄 Активные задачи</h3>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Задача
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Статус
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Прогресс
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Время
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Действия
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{job.name}</div>
                    <div className="text-sm text-gray-500">ID: {job.id}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getJobStatusColor(job.status)}`}>
                      {getJobStatusText(job.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${job.progress}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-900">{job.progress}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {job.duration ? formatDuration(job.duration) : 'Выполняется'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">👁️</button>
                      {job.status === 'running' && (
                        <button className="text-red-600 hover:text-red-900">⏹️</button>
                      )}
                      <button className="text-gray-600 hover:text-gray-900">📋</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CICDRunner;
