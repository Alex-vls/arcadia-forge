import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import ForgeEscrowABI from '../contracts/ForgeEscrow.json';

interface Bounty {
  id: string;
  repoName: string;
  issueId: string;
  amount: string;
  currency: string;
  creator: string;
  assignee?: string;
  status: 'open' | 'assigned' | 'completed' | 'paid' | 'expired' | 'cancelled';
  description: string;
  tags: string[];
  createdAt: number;
  expiresAt: number;
}

interface BountyMarketplaceProps {
  userAddress: string;
  contractAddress: string;
}

const BountyMarketplace: React.FC<BountyMarketplaceProps> = ({ userAddress, contractAddress }) => {
  const [bounties, setBounties] = useState<Bounty[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    loadBounties();
  }, [contractAddress]);

  const loadBounties = async () => {
    try {
      setLoading(true);
      
      if (typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask не установлен');
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const contract = new ethers.Contract(contractAddress, ForgeEscrowABI, provider);

      // Получение всех баунти (в реальном проекте нужно пагинация)
      const bountyCount = await contract.getBountyCount();
      const allBounties: Bounty[] = [];

      for (let i = 1; i <= Math.min(bountyCount.toNumber(), 50); i++) {
        try {
          const bounty = await contract.getBounty(i.toString());
          if (bounty.creator !== ethers.constants.AddressZero) {
            allBounties.push({
              id: i.toString(),
              repoName: bounty.repoName,
              issueId: bounty.issueId,
              amount: ethers.utils.formatEther(bounty.amount),
              currency: 'ACD',
              creator: bounty.creator,
              assignee: bounty.assignee !== ethers.constants.AddressZero ? bounty.assignee : undefined,
              status: getBountyStatus(bounty.status),
              description: bounty.metadata,
              tags: parseTags(bounty.metadata),
              createdAt: bounty.createdAt.toNumber(),
              expiresAt: bounty.expiresAt.toNumber()
            });
          }
        } catch (err) {
          console.error(`Error loading bounty ${i}:`, err);
        }
      }

      setBounties(allBounties);
    } catch (err) {
      console.error('Error loading bounties:', err);
    } finally {
      setLoading(false);
    }
  };

  const getBountyStatus = (status: number): Bounty['status'] => {
    const statuses = ['open', 'assigned', 'completed', 'paid', 'expired', 'cancelled'];
    return statuses[status] as Bounty['status'];
  };

  const parseTags = (metadata: string): string[] => {
    try {
      const parsed = JSON.parse(metadata);
      return parsed.tags || [];
    } catch {
      return [];
    }
  };

  const filteredBounties = bounties
    .filter(bounty => {
      if (filter !== 'all' && bounty.status !== filter) return false;
      if (searchTerm && !bounty.repoName.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return b.createdAt - a.createdAt;
        case 'oldest':
          return a.createdAt - b.createdAt;
        case 'amount-high':
          return parseFloat(b.amount) - parseFloat(a.amount);
        case 'amount-low':
          return parseFloat(a.amount) - parseFloat(b.amount);
        default:
          return 0;
      }
    });

  const getStatusColor = (status: string) => {
    const colors = {
      open: 'bg-green-100 text-green-800',
      assigned: 'bg-blue-100 text-blue-800',
      completed: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-purple-100 text-purple-800',
      expired: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status: string) => {
    const texts = {
      open: 'Открыт',
      assigned: 'Назначен',
      completed: 'Завершен',
      paid: 'Оплачен',
      expired: 'Истек',
      cancelled: 'Отменен'
    };
    return texts[status as keyof typeof texts] || status;
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('ru-RU');
  };

  const isExpired = (expiresAt: number) => {
    return Date.now() / 1000 > expiresAt;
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
          💰 Маркетплейс баунти
        </h2>
        <p className="text-gray-600">
          Найдите интересные задачи и заработайте ACD токены
        </p>
      </div>

      {/* Фильтры и поиск */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Поиск
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Поиск по репозиторию..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Статус
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Все</option>
              <option value="open">Открытые</option>
              <option value="assigned">Назначенные</option>
              <option value="completed">Завершенные</option>
              <option value="paid">Оплаченные</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Сортировка
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="newest">Сначала новые</option>
              <option value="oldest">Сначала старые</option>
              <option value="amount-high">По сумме (высокая)</option>
              <option value="amount-low">По сумме (низкая)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={loadBounties}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200"
            >
              🔄 Обновить
            </button>
          </div>
        </div>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{bounties.length}</div>
          <div className="text-sm text-gray-600">Всего баунти</div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-600">
            {bounties.filter(b => b.status === 'open').length}
          </div>
          <div className="text-sm text-gray-600">Открытых</div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-4 text-center">
          <div className="text-2xl font-bold text-purple-600">
            {bounties.filter(b => b.status === 'paid').length}
          </div>
          <div className="text-sm text-gray-600">Оплаченных</div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-4 text-center">
          <div className="text-2xl font-bold text-orange-600">
            {bounties.reduce((sum, b) => sum + parseFloat(b.amount), 0).toFixed(2)}
          </div>
          <div className="text-sm text-gray-600">ACD в обороте</div>
        </div>
      </div>

      {/* Список баунти */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredBounties.map((bounty) => (
          <div
            key={bounty.id}
            className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {bounty.repoName} #{bounty.issueId}
                  </h3>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {bounty.description}
                  </p>
                </div>
                <div className="ml-4 text-right">
                  <div className="text-2xl font-bold text-green-600">
                    {bounty.amount} {bounty.currency}
                  </div>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(bounty.status)}`}>
                    {getStatusText(bounty.status)}
                  </span>
                </div>
              </div>

              {/* Теги */}
              {bounty.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {bounty.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Информация */}
              <div className="grid grid-cols-2 gap-4 text-sm text-gray-500 mb-4">
                <div>
                  <span className="font-medium">Создан:</span> {formatTime(bounty.createdAt)}
                </div>
                <div>
                  <span className="font-medium">Истекает:</span> {formatTime(bounty.expiresAt)}
                </div>
                <div>
                  <span className="font-medium">Создатель:</span>
                  <span className="ml-1 font-mono text-xs">
                    {bounty.creator.slice(0, 6)}...{bounty.creator.slice(-4)}
                  </span>
                </div>
                {bounty.assignee && (
                  <div>
                    <span className="font-medium">Исполнитель:</span>
                    <span className="ml-1 font-mono text-xs">
                      {bounty.assignee.slice(0, 6)}...{bounty.assignee.slice(-4)}
                    </span>
                  </div>
                )}
              </div>

              {/* Действия */}
              <div className="flex space-x-3">
                <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200">
                  👁️ Просмотреть
                </button>
                {bounty.status === 'open' && !isExpired(bounty.expiresAt) && (
                  <button className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors duration-200">
                    ✋ Взять в работу
                  </button>
                )}
                {bounty.status === 'assigned' && bounty.assignee === userAddress && (
                  <button className="flex-1 bg-yellow-600 text-white py-2 px-4 rounded-md hover:bg-yellow-700 transition-colors duration-200">
                    ✅ Завершить
                  </button>
                )}
              </div>

              {/* Предупреждение об истечении */}
              {isExpired(bounty.expiresAt) && bounty.status === 'open' && (
                <div className="mt-3 bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded text-sm">
                  ⏰ Баунти истек
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredBounties.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            Баунти не найдены
          </h3>
          <p className="text-gray-500">
            Попробуйте изменить фильтры или поисковый запрос
          </p>
        </div>
      )}
    </div>
  );
};

export default BountyMarketplace;
