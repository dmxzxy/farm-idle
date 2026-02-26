import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { formatGold } from '../../utils/format';
import type { ActiveView } from '../../types';

const NAV_ITEMS: { id: ActiveView; label: string; emoji: string }[] = [
  { id: 'farm',      label: '农场', emoji: '🌾' },
  { id: 'inventory', label: '仓库', emoji: '📦' },
  { id: 'buildings', label: '建筑', emoji: '🏗️' },
  { id: 'orders',    label: '订单', emoji: '📋' },
  { id: 'stats',     label: '统计', emoji: '📊' },
];

export default function HUD() {
  const { player, farm, activeView, setActiveView } = useGameStore(s => ({
    player: s.player,
    farm: s.farm,
    activeView: s.activeView,
    setActiveView: s.setActiveView,
  }));

  const prestigePct = player.prestigeToNextLevel > 0
    ? Math.min(100, (player.prestige / player.prestigeToNextLevel) * 100)
    : 0;
  const inventoryUsed = Object.values(farm.inventory.items).reduce((a, b) => a + b, 0);
  const pendingOrders = farm.activeOrders.filter(o => !o.completed && !o.failed).length;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-gray-900 border-t border-gray-700">
      {/* Resource bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-800">
        <div className="flex items-center gap-4 text-sm">
          <span className="text-yellow-400 font-bold">
            💰 {formatGold(player.gold)}G
          </span>
          <span className="text-purple-400 font-bold">
            ⭐ Lv{player.level}
          </span>
          <div className="flex items-center gap-1">
            <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-purple-500 transition-all duration-300"
                style={{ width: `${prestigePct}%` }}
              />
            </div>
            <span className="text-gray-400 text-xs">{Math.floor(player.prestige)}/{player.prestigeToNextLevel}</span>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-400">
          <span>📦 {inventoryUsed}/{farm.inventory.capacity}</span>
          {player.gems > 0 && <span className="text-blue-400">💎 {player.gems}</span>}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className={`flex-1 flex flex-col items-center py-2 gap-0.5 text-xs transition-colors relative ${
              activeView === item.id
                ? 'text-yellow-400 bg-gray-800'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <span className="text-lg leading-none">{item.emoji}</span>
            <span>{item.label}</span>
            {item.id === 'orders' && pendingOrders > 0 && (
              <span className="absolute top-1 right-2 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {pendingOrders}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
