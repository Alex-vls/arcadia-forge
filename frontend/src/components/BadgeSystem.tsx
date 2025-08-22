import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import ForgeBadgesABI from '../contracts/ForgeBadges.json';

interface Badge {
  id: number;
  name: string;
  description: string;
  badgeType: number;
  level: number;
  metadataURI: string;
  imageUrl?: string;
}

interface BadgeSystemProps {
  userAddress: string;
  contractAddress: string;
}

const BadgeSystem: React.FC<BadgeSystemProps> = ({ userAddress, contractAddress }) => {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const badgeTypes = [
    'Contributor',
    'Maintainer', 
    'Security',
    'Performance',
    'Innovation',
    'Community',
    'Mentor',
    'Bug Hunter'
  ];

  const badgeLevels = [
    'Bronze',
    'Silver', 
    'Gold',
    'Platinum',
    'Diamond'
  ];

  const badgeColors = {
    Contributor: '#4CAF50',
    Maintainer: '#2196F3',
    Security: '#F44336',
    Performance: '#FF9800',
    Innovation: '#9C27B0',
    Community: '#00BCD4',
    Mentor: '#795548',
    'Bug Hunter': '#607D8B'
  };

  useEffect(() => {
    if (userAddress && contractAddress) {
      loadUserBadges();
    }
  }, [userAddress, contractAddress]);

  const loadUserBadges = async () => {
    try {
      setLoading(true);
      
      if (typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask не установлен');
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const contract = new ethers.Contract(contractAddress, ForgeBadgesABI, provider);

      // Получение бейджей пользователя
      const userBadgeIds = await contract.getUserBadges(userAddress);
      
      const userBadges: Badge[] = [];
      
      for (const badgeId of userBadgeIds) {
        const badge = await contract.getBadge(badgeId);
        const metadata = await fetchBadgeMetadata(badge.metadataURI);
        
        userBadges.push({
          id: badgeId.toNumber(),
          name: badge.name,
          description: badge.description,
          badgeType: badge.badgeType,
          level: badge.level,
          metadataURI: badge.metadataURI,
          imageUrl: metadata.image
        });
      }

      setBadges(userBadges);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки бейджей');
    } finally {
      setLoading(false);
    }
  };

  const fetchBadgeMetadata = async (metadataURI: string) => {
    try {
      const response = await fetch(metadataURI);
      return await response.json();
    } catch (err) {
      return { image: '/default-badge.png' };
    }
  };

  const getBadgeIcon = (badgeType: number) => {
    const icons = {
      0: '👨‍💻', // Contributor
      1: '🔧',   // Maintainer
      2: '🛡️',   // Security
      3: '⚡',   // Performance
      4: '💡',   // Innovation
      5: '🤝',   // Community
      6: '🎓',   // Mentor
      7: '🐛'    // Bug Hunter
    };
    return icons[badgeType as keyof typeof icons] || '🏆';
  };

  const getBadgeProgress = (badgeType: number) => {
    // Здесь должна быть логика получения прогресса для каждого типа бейджа
    // Например, количество коммитов, закрытых issues и т.д.
    const progress = {
      0: 75, // Contributor - 75% до следующего уровня
      1: 30, // Maintainer
      2: 90, // Security
      3: 45, // Performance
      4: 60, // Innovation
      5: 80, // Community
      6: 25, // Mentor
      7: 95  // Bug Hunter
    };
    return progress[badgeType as keyof typeof progress] || 0;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        <strong>Ошибка:</strong> {error}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          🏆 Мои достижения
        </h2>
        <p className="text-gray-600">
          Ваши бейджи за вклад в развитие экосистемы Arcadia Forge
        </p>
      </div>

      {badges.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🎯</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            У вас пока нет бейджей
          </h3>
          <p className="text-gray-500 mb-6">
            Начните вносить вклад в проекты, чтобы получить свои первые бейджи!
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {badgeTypes.map((type, index) => (
              <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl mb-2">{getBadgeIcon(index)}</div>
                <div className="text-sm font-medium text-gray-700">{type}</div>
                <div className="text-xs text-gray-500">0/100</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
            >
              <div className="relative">
                {badge.imageUrl ? (
                  <img
                    src={badge.imageUrl}
                    alt={badge.name}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div 
                    className="w-full h-48 flex items-center justify-center text-6xl"
                    style={{ backgroundColor: badgeColors[badgeTypes[badge.badgeType] as keyof typeof badgeColors] }}
                  >
                    {getBadgeIcon(badge.badgeType)}
                  </div>
                )}
                <div className="absolute top-4 right-4">
                  <span className="bg-white bg-opacity-90 px-2 py-1 rounded-full text-xs font-semibold text-gray-700">
                    {badgeLevels[badge.level - 1]}
                  </span>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {badge.name}
                  </h3>
                  <span className="text-2xl">
                    {getBadgeIcon(badge.badgeType)}
                  </span>
                </div>
                
                <p className="text-gray-600 text-sm mb-4">
                  {badge.description}
                </p>
                
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Прогресс</span>
                    <span>{getBadgeProgress(badge.badgeType)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${getBadgeProgress(badge.badgeType)}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Уровень {badge.level}/5</span>
                  <span>ID: #{badge.id}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Статистика */}
      <div className="mt-12 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          📊 Статистика достижений
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{badges.length}</div>
            <div className="text-sm text-gray-600">Всего бейджей</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {badges.filter(b => b.level >= 3).length}
            </div>
            <div className="text-sm text-gray-600">Gold+ уровень</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {new Set(badges.map(b => b.badgeType)).size}
            </div>
            <div className="text-sm text-gray-600">Типов бейджей</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {badges.reduce((sum, b) => sum + b.level, 0)}
            </div>
            <div className="text-sm text-gray-600">Общий уровень</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BadgeSystem;
