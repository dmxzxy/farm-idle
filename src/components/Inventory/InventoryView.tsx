import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ITEM_MAP } from '../../config/crops';
import { formatGold } from '../../utils/format';

export default function InventoryView() {
  const { items, capacity, sell, sellAll } = useGameStore(s => ({
    items: s.farm.inventory.items,
    capacity: s.farm.inventory.capacity,
    sell: s.sell,
    sellAll: s.sellAll,
  }));

  const [search, setSearch] = useState('');

  const entries = Object.entries(items)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ id, qty, config: ITEM_MAP.get(id) }))
    .filter(e => e.config && e.config.name.includes(search))
    .sort((a, b) => (b.config?.basePrice ?? 0) * b.qty - (a.config?.basePrice ?? 0) * a.qty);

  const totalValue = entries.reduce((sum, e) => sum + (e.config?.basePrice ?? 0) * e.qty, 0);
  const usedSlots = Object.values(items).reduce((a, b) => a + b, 0);

  return (
    <div className="flex flex-col gap-3 pb-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-yellow-300">📦 仓库</h2>
        <span className="text-sm text-gray-400">{usedSlots}/{capacity} 格</span>
      </div>

      {/* Storage bar */}
      <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all ${capacity > 0 && usedSlots / capacity > 0.9 ? 'bg-red-500' : 'bg-blue-500'}`}
          style={{ width: `${capacity > 0 ? Math.min(100, (usedSlots / capacity) * 100) : 0}%` }}
        />
      </div>

      <div className="flex gap-2">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="搜索物品..."
          className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-1.5 text-sm border border-gray-600 focus:outline-none focus:border-yellow-500"
        />
        <button
          onClick={sellAll}
          className="px-3 py-1.5 bg-yellow-600 hover:bg-yellow-500 text-white text-sm font-bold rounded-lg transition-colors"
        >
          全部出售 (+{formatGold(totalValue)}G)
        </button>
      </div>

      {entries.length === 0 ? (
        <div className="text-center text-gray-500 py-12">
          <div className="text-4xl mb-2">📭</div>
          <p>仓库是空的，去农场收割吧！</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2">
          {entries.map(({ id, qty, config }) => {
            if (!config) return null;
            const value = config.basePrice * qty;
            return (
              <div
                key={id}
                className="flex items-center gap-3 bg-gray-800 rounded-xl px-4 py-3 border border-gray-700"
              >
                <span className="text-2xl">{config.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white text-sm">{config.name}</p>
                  <p className="text-xs text-gray-400">{formatGold(config.basePrice)}G/个</p>
                </div>
                <div className="text-right mr-3">
                  <p className="font-bold text-white">×{qty}</p>
                  <p className="text-xs text-yellow-400">{formatGold(value)}G</p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => sell(id, 1)}
                    className="px-2 py-1 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded"
                  >
                    -1
                  </button>
                  <button
                    onClick={() => sell(id, qty)}
                    className="px-2 py-1 bg-yellow-700 hover:bg-yellow-600 text-white text-xs rounded"
                  >
                    全卖
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
