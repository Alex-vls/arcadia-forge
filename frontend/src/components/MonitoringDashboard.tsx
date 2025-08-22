import React, { useState, useEffect } from 'react';

interface Metric {
  name: string;
  value: number;
  unit: string;
  change: number;
  trend: 'up' | 'down' | 'stable';
}

interface Alert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

interface ServiceStatus {
  name: string;
  status: 'healthy' | 'degraded' | 'down';
  uptime: number;
  responseTime: number;
  lastCheck: string;
}

interface MonitoringDashboardProps {
  userAddress: string;
}

const MonitoringDashboard: React.FC<MonitoringDashboardProps> = ({ userAddress }) => {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [services, setServices] = useState<ServiceStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('24h');

  useEffect(() => {
    loadMonitoringData();
  }, [userAddress, timeRange]);

  const loadMonitoringData = async () => {
    try {
      setLoading(true);
      
      // Имитация загрузки метрик
      const mockMetrics: Metric[] = [
        {
          name: 'Активные пользователи',
          value: 1247,
          unit: '',
          change: 12.5,
          trend: 'up'
        },
        {
          name: 'Репозитории',
          value: 3456,
          unit: '',
          change: 8.2,
          trend: 'up'
        },
        {
          name: 'CI/CD задачи',
          value: 89,
          unit: '',
          change: -3.1,
          trend: 'down'
        },
        {
          name: 'Среднее время ответа',
          value: 245,
          unit: 'ms',
          change: -15.2,
          trend: 'up'
        },
        {
          name: 'Ошибки 5xx',
          value: 0.12,
          unit: '%',
          change: -25.0,
          trend: 'up'
        },
        {
          name: 'ACD оборот',
          value: 125000,
          unit: 'ACD',
          change: 18.7,
          trend: 'up'
        }
      ];

      const mockAlerts: Alert[] = [
        {
          id: '1',
          severity: 'warning',
          title: 'Высокая нагрузка на CI/CD',
          message: 'Среднее время выполнения задач превышает 10 минут',
          timestamp: new Date(Date.now() - 300000).toISOString(), // 5 минут назад
          acknowledged: false
        },
        {
          id: '2',
          severity: 'info',
          title: 'Обновление системы',
          message: 'Запланировано обновление в 02:00 UTC',
          timestamp: new Date(Date.now() - 1800000).toISOString(), // 30 минут назад
          acknowledged: true
        },
        {
          id: '3',
          severity: 'critical',
          title: 'Ошибка базы данных',
          message: 'Превышен лимит подключений к PostgreSQL',
          timestamp: new Date(Date.now() - 600000).toISOString(), // 10 минут назад
          acknowledged: false
        }
      ];

      const mockServices: ServiceStatus[] = [
        {
          name: 'Forgejo Core',
          status: 'healthy',
          uptime: 99.98,
          responseTime: 120,
          lastCheck: new Date().toISOString()
        },
        {
          name: 'PostgreSQL',
          status: 'degraded',
          uptime: 99.85,
          responseTime: 450,
          lastCheck: new Date().toISOString()
        },
        {
          name: 'Redis Cache',
          status: 'healthy',
          uptime: 99.99,
          responseTime: 5,
          lastCheck: new Date().toISOString()
        },
        {
          name: 'Arcadia Pay',
          status: 'healthy',
          uptime: 99.95,
          responseTime: 180,
          lastCheck: new Date().toISOString()
        },
        {
          name: 'Arcadia ID',
          status: 'healthy',
          uptime: 99.97,
          responseTime: 95,
          lastCheck: new Date().toISOString()
        },
        {
          name: 'Migration Service',
          status: 'down',
          uptime: 95.2,
          responseTime: 0,
          lastCheck: new Date(Date.now() - 300000).toISOString() // 5 минут назад
        }
      ];

      setMetrics(mockMetrics);
      setAlerts(mockAlerts);
      setServices(mockServices);
    } catch (err) {
      console.error('Error loading monitoring data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '📈';
      case 'down': return '📉';
      default: return '➡️';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getSeverityColor = (severity: string) => {
    const colors = {
      critical: 'bg-red-100 text-red-800 border-red-200',
      warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      info: 'bg-blue-100 text-blue-800 border-blue-200'
    };
    return colors[severity as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusColor = (status: string) => {
    const colors = {
      healthy: 'bg-green-100 text-green-800',
      degraded: 'bg-yellow-100 text-yellow-800',
      down: 'bg-red-100 text-red-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status: string) => {
    const texts = {
      healthy: 'Работает',
      degraded: 'Деградирован',
      down: 'Не работает'
    };
    return texts[status as keyof typeof texts] || status;
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('ru-RU');
  };

  const formatUptime = (uptime: number) => {
    return `${uptime.toFixed(2)}%`;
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
          📊 Мониторинг и аналитика
        </h2>
        <p className="text-gray-600">
          Система мониторинга и аналитики Arcadia Forge
        </p>
      </div>

      {/* Фильтры */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex justify-between items-center">
          <div className="flex space-x-4">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="1h">Последний час</option>
              <option value="24h">Последние 24 часа</option>
              <option value="7d">Последние 7 дней</option>
              <option value="30d">Последние 30 дней</option>
            </select>
          </div>
          <button
            onClick={loadMonitoringData}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
          >
            🔄 Обновить
          </button>
        </div>
      </div>

      {/* Ключевые метрики */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {metrics.map((metric, index) => (
          <div key={index} className="bg-white rounded-xl shadow-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">{metric.name}</span>
              <span className={`text-lg ${getTrendColor(metric.trend)}`}>
                {getTrendIcon(metric.trend)}
              </span>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {metric.value.toLocaleString()}{metric.unit}
            </div>
            <div className={`text-sm ${getTrendColor(metric.trend)}`}>
              {metric.change > 0 ? '+' : ''}{metric.change}% с прошлого периода
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Статус сервисов */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">🔧 Статус сервисов</h3>
          
          <div className="space-y-4">
            {services.map((service) => (
              <div key={service.name} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <div>
                    <div className="font-medium text-gray-900">{service.name}</div>
                    <div className="text-sm text-gray-600">
                      Аптайм: {formatUptime(service.uptime)} • 
                      Ответ: {service.responseTime}ms
                    </div>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(service.status)}`}>
                  {getStatusText(service.status)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Активные алерты */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">🚨 Активные алерты</h3>
          
          <div className="space-y-4">
            {alerts.filter(alert => !alert.acknowledged).map((alert) => (
              <div key={alert.id} className={`border rounded-lg p-4 ${getSeverityColor(alert.severity)}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-medium mb-1">{alert.title}</div>
                    <div className="text-sm opacity-90">{alert.message}</div>
                    <div className="text-xs opacity-75 mt-2">
                      {formatTime(alert.timestamp)}
                    </div>
                  </div>
                  <button
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="ml-4 text-sm underline hover:no-underline"
                  >
                    Отметить
                  </button>
                </div>
              </div>
            ))}
            
            {alerts.filter(alert => !alert.acknowledged).length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">✅</div>
                <div>Нет активных алертов</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Графики */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">📈 Активность пользователей</h3>
          <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
            <span className="text-gray-500">📊 График активности пользователей</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">⚡ Производительность</h3>
          <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
            <span className="text-gray-500">📊 График производительности</span>
          </div>
        </div>
      </div>

      {/* Детальная аналитика */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📋 Детальная аналитика</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Топ репозиториев</h4>
            <div className="space-y-2">
              {[
                { name: 'web-app', stars: 1250, forks: 89 },
                { name: 'api-service', stars: 890, forks: 45 },
                { name: 'mobile-app', stars: 567, forks: 23 },
                { name: 'docs', stars: 234, forks: 12 },
                { name: 'utils', stars: 123, forks: 8 }
              ].map((repo, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <span className="text-sm font-medium">{repo.name}</span>
                  <div className="text-xs text-gray-600">
                    ⭐ {repo.stars} 🔀 {repo.forks}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-3">Топ контрибьюторов</h4>
            <div className="space-y-2">
              {[
                { name: 'alex_dev', commits: 156, repos: 8 },
                { name: 'maria_code', commits: 134, repos: 6 },
                { name: 'john_doe', commits: 98, repos: 4 },
                { name: 'sarah_tech', commits: 87, repos: 5 },
                { name: 'mike_swift', commits: 76, repos: 3 }
              ].map((user, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <span className="text-sm font-medium">{user.name}</span>
                  <div className="text-xs text-gray-600">
                    📝 {user.commits} 📁 {user.repos}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-3">Статистика CI/CD</h4>
            <div className="space-y-2">
              {[
                { metric: 'Успешные сборки', value: '94.2%', trend: 'up' },
                { metric: 'Среднее время сборки', value: '8.5 мин', trend: 'down' },
                { metric: 'Активные раннеры', value: '12/15', trend: 'stable' },
                { metric: 'Ошибки сборки', value: '5.8%', trend: 'down' },
                { metric: 'Параллельные задачи', value: '45', trend: 'up' }
              ].map((stat, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <span className="text-sm font-medium">{stat.metric}</span>
                  <div className="text-xs text-gray-600">
                    {stat.value} {stat.trend === 'up' ? '📈' : stat.trend === 'down' ? '📉' : '➡️'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Логи и события */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📝 Последние события</h3>
        
        <div className="space-y-3">
          {[
            { time: '10:45:23', level: 'INFO', message: 'Новый репозиторий создан: user123/awesome-project' },
            { time: '10:42:15', level: 'WARN', message: 'Высокая нагрузка на CI/CD раннеры' },
            { time: '10:38:47', level: 'INFO', message: 'Пользователь alex_dev получил бейдж "Contributor"' },
            { time: '10:35:12', level: 'ERROR', message: 'Ошибка подключения к Arcadia Pay API' },
            { time: '10:32:08', level: 'INFO', message: 'Завершена миграция репозитория с GitHub' },
            { time: '10:28:33', level: 'INFO', message: 'Новый баунти создан: 500 ACD за исправление бага' }
          ].map((event, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="text-xs text-gray-500 w-16">{event.time}</div>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                event.level === 'ERROR' ? 'bg-red-100 text-red-800' :
                event.level === 'WARN' ? 'bg-yellow-100 text-yellow-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {event.level}
              </span>
              <div className="flex-1 text-sm text-gray-700">{event.message}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MonitoringDashboard;
