import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

interface UserProfile {
  did: string;
  username: string;
  email: string;
  avatar: string;
  walletAddress: string;
  verified: boolean;
  reputation: number;
  badges: string[];
  organizations: string[];
  createdAt: string;
}

interface AuthRequest {
  id: string;
  clientId: string;
  redirectUri: string;
  scope: string[];
  state: string;
  nonce: string;
  responseType: string;
  createdAt: string;
  expiresAt: string;
}

interface ArcadiaIDIntegrationProps {
  userAddress: string;
}

const ArcadiaIDIntegration: React.FC<ArcadiaIDIntegrationProps> = ({ userAddress }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authRequests, setAuthRequests] = useState<AuthRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    checkConnection();
    if (isConnected) {
      loadProfile();
      loadAuthRequests();
    }
  }, [userAddress, isConnected]);

  const checkConnection = async () => {
    try {
      // Проверка подключения к Arcadia ID
      const response = await fetch('/api/arcadia-id/status');
      if (response.ok) {
        const data = await response.json();
        setIsConnected(data.connected);
      }
    } catch (err) {
      console.error('Error checking Arcadia ID connection:', err);
    }
  };

  const loadProfile = async () => {
    try {
      setLoading(true);
      
      // Имитация загрузки профиля
      const mockProfile: UserProfile = {
        did: 'did:arcadia:123456789abcdef',
        username: 'alex_dev',
        email: 'alex@example.com',
        avatar: '/avatars/alex.png',
        walletAddress: userAddress,
        verified: true,
        reputation: 1250,
        badges: ['contributor', 'maintainer', 'security'],
        organizations: ['acme-corp', 'startup-inc'],
        createdAt: '2023-01-15T10:30:00Z'
      };

      setProfile(mockProfile);
    } catch (err) {
      console.error('Error loading profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadAuthRequests = async () => {
    try {
      const mockRequests: AuthRequest[] = [
        {
          id: 'req-1',
          clientId: 'forge-app',
          redirectUri: 'https://forge.veles-empire.com/callback',
          scope: ['openid', 'profile', 'email'],
          state: 'random-state-1',
          nonce: 'random-nonce-1',
          responseType: 'code',
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 300000).toISOString() // 5 минут
        },
        {
          id: 'req-2',
          clientId: 'mobile-app',
          redirectUri: 'arcadia://callback',
          scope: ['openid', 'profile'],
          state: 'random-state-2',
          nonce: 'random-nonce-2',
          responseType: 'code',
          createdAt: new Date(Date.now() - 60000).toISOString(), // 1 минута назад
          expiresAt: new Date(Date.now() + 240000).toISOString() // 4 минуты
        }
      ];

      setAuthRequests(mockRequests);
    } catch (err) {
      console.error('Error loading auth requests:', err);
    }
  };

  const connectWallet = async () => {
    try {
      if (typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask не установлен');
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      
      if (accounts.length > 0) {
        // Автоматическая регистрация в Arcadia ID
        await registerWithArcadiaID(accounts[0]);
      }
    } catch (err) {
      console.error('Error connecting wallet:', err);
    }
  };

  const registerWithArcadiaID = async (address: string) => {
    try {
      const response = await fetch('/api/arcadia-id/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address,
          username: `user_${address.slice(2, 8)}`,
          email: `${address.slice(2, 8)}@arcadia.id`
        }),
      });

      if (response.ok) {
        setIsConnected(true);
        await loadProfile();
      }
    } catch (err) {
      console.error('Error registering with Arcadia ID:', err);
    }
  };

  const signMessage = async (message: string) => {
    try {
      if (typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask не установлен');
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const signature = await signer.signMessage(message);
      
      return signature;
    } catch (err) {
      console.error('Error signing message:', err);
      throw err;
    }
  };

  const createDID = async () => {
    try {
      const message = `Create DID for Arcadia Forge\nTimestamp: ${Date.now()}`;
      const signature = await signMessage(message);
      
      const response = await fetch('/api/arcadia-id/did', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address: userAddress,
          signature,
          message
        }),
      });

      if (response.ok) {
        await loadProfile();
      }
    } catch (err) {
      console.error('Error creating DID:', err);
    }
  };

  const verifyCredential = async (credentialType: string) => {
    try {
      const message = `Verify ${credentialType} credential\nTimestamp: ${Date.now()}`;
      const signature = await signMessage(message);
      
      const response = await fetch('/api/arcadia-id/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address: userAddress,
          signature,
          credentialType
        }),
      });

      if (response.ok) {
        await loadProfile();
      }
    } catch (err) {
      console.error('Error verifying credential:', err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('ru-RU');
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
          🆔 Arcadia ID Интеграция
        </h2>
        <p className="text-gray-600">
          Децентрализованная идентификация и аутентификация
        </p>
      </div>

      {!isConnected ? (
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="text-6xl mb-4">🔗</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            Подключитесь к Arcadia ID
          </h3>
          <p className="text-gray-500 mb-6">
            Для использования всех функций необходимо подключить кошелек и создать DID
          </p>
          <button
            onClick={connectWallet}
            className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors duration-200"
          >
            🔗 Подключить кошелек
          </button>
        </div>
      ) : (
        <>
          {/* Навигация */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <nav className="flex space-x-8">
              {[
                { id: 'profile', name: 'Профиль', icon: '👤' },
                { id: 'credentials', name: 'Учетные данные', icon: '🎫' },
                { id: 'organizations', name: 'Организации', icon: '🏢' },
                { id: 'auth', name: 'Авторизация', icon: '🔐' },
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
          {activeTab === 'profile' && profile && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-start space-x-6">
                  <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-3xl">👤</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-2xl font-bold text-gray-900">{profile.username}</h3>
                      {profile.verified && (
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                          ✅ Проверен
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 mb-4">{profile.email}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <div className="text-sm text-gray-500">DID</div>
                        <div className="font-mono text-sm text-gray-900 truncate">{profile.did}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Кошелек</div>
                        <div className="font-mono text-sm text-gray-900">
                          {profile.walletAddress.slice(0, 6)}...{profile.walletAddress.slice(-4)}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Репутация</div>
                        <div className="font-semibold text-gray-900">{profile.reputation}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Дата регистрации</div>
                        <div className="text-sm text-gray-900">{formatDate(profile.createdAt)}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Бейджи */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">🏆 Бейджи</h4>
                <div className="flex flex-wrap gap-2">
                  {profile.badges.map((badge) => (
                    <span
                      key={badge}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              </div>

              {/* Организации */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">🏢 Организации</h4>
                <div className="flex flex-wrap gap-2">
                  {profile.organizations.map((org) => (
                    <span
                      key={org}
                      className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium"
                    >
                      {org}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'credentials' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">🎫 Учетные данные</h3>
                  <button
                    onClick={() => verifyCredential('email')}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
                  >
                    ➕ Добавить
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <span className="text-lg">✅</span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">Email Verification</div>
                        <div className="text-sm text-gray-600">alex@example.com</div>
                      </div>
                    </div>
                    <span className="text-green-600 text-sm font-medium">Проверен</span>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <span className="text-lg">🔗</span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">GitHub Account</div>
                        <div className="text-sm text-gray-600">github.com/alex_dev</div>
                      </div>
                    </div>
                    <button className="text-blue-600 text-sm font-medium hover:text-blue-800">
                      Подключить
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <span className="text-lg">🎓</span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">Education</div>
                        <div className="text-sm text-gray-600">Computer Science Degree</div>
                      </div>
                    </div>
                    <button className="text-blue-600 text-sm font-medium hover:text-blue-800">
                      Добавить
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'auth' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">🔐 Запросы авторизации</h3>
                
                <div className="space-y-4">
                  {authRequests.map((request) => (
                    <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <div className="font-medium text-gray-900">{request.clientId}</div>
                          <div className="text-sm text-gray-600">{request.redirectUri}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500">
                            Истекает: {formatTime(request.expiresAt)}
                          </div>
                          <div className="text-xs text-gray-400">
                            Создан: {formatTime(request.createdAt)}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mb-3">
                        {request.scope.map((scope) => (
                          <span
                            key={scope}
                            className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs"
                          >
                            {scope}
                          </span>
                        ))}
                      </div>
                      
                      <div className="flex space-x-3">
                        <button className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors duration-200">
                          ✅ Разрешить
                        </button>
                        <button className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors duration-200">
                          ❌ Отклонить
                        </button>
                        <button className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors duration-200">
                          👁️ Детали
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">⚙️ Настройки Arcadia ID</h3>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Имя пользователя
                    </label>
                    <input
                      type="text"
                      defaultValue={profile?.username}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      defaultValue={profile?.email}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="two-factor"
                      defaultChecked
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="two-factor" className="ml-2 block text-sm text-gray-900">
                      Двухфакторная аутентификация
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="notifications"
                      defaultChecked
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="notifications" className="ml-2 block text-sm text-gray-900">
                      Уведомления о новых запросах авторизации
                    </label>
                  </div>

                  <button className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200">
                    💾 Сохранить настройки
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ArcadiaIDIntegration;
