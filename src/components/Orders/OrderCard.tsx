import React from 'react';
import type { OrderState } from '../../types';
import { ITEM_MAP } from '../../config/crops';
import { useGameStore } from '../../store/gameStore';
import { formatGold, formatTime } from '../../utils/format';

interface Props {
  order: OrderState;
}

const TIER_STYLE = {
  normal: { bg: 'bg-gray-800', border: 'border-gray-600', badge: 'bg-gray-600 text-gray-200', label: '普通' },
  elite:  { bg: 'bg-gray-800', border: 'border-purple-600', badge: 'bg-purple-700 text-purple-200', label: '精英' },
  super:  { bg: 'bg-gray-800', border: 'border-yellow-500', badge: 'bg-yellow-700 text-yellow-200', label: '超级' },
  urgent: { bg: 'bg-gray-800', border: 'border-red-500', badge: 'bg-red-700 text-red-200', label: '紧急' },
};

export default function OrderCard({ order }: Props) {
  const { submitOrder, items } = useGameStore(s => ({
    submitOrder: s.submitOrder,
    items: s.farm.inventory.items,
  }));

  const style = TIER_STYLE[order.tier];
  const nowMs = Date.now();
  const remainingMs = order.deadline - nowMs;
  const isExpired = remainingMs <= 0;

  const canComplete = !order.completed && !isExpired && order.requirements.every(
    req => (items[req.itemId] ?? 0) >= req.qty
  );

  const progress = order.requirements.map(req => ({
    ...req,
    have: items[req.itemId] ?? 0,
    config: ITEM_MAP.get(req.itemId),
  }));

  if (order.completed) {
    return (
      <div className="bg-gray-800/50 rounded-xl border border-green-800 p-3 opacity-60">
        <div className="flex items-center gap-2 text-green-400">
          <span>✅</span>
          <span className="text-sm font-medium">{order.title} — 已完成</span>
        </div>
      </div>
    );
  }

  if (isExpired) {
    return (
      <div className="bg-gray-800/50 rounded-xl border border-red-900 p-3 opacity-60">
        <div className="flex items-center gap-2 text-red-400">
          <span>⌛</span>
          <span className="text-sm font-medium">{order.title} — 已过期</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${style.bg} rounded-xl border ${style.border} p-4`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-0.5 rounded font-bold ${style.badge}`}>{style.label}</span>
          <h3 className="font-medium text-white text-sm">{order.title}</h3>
        </div>
        <span className={`text-xs ${remainingMs < 3600_000 ? 'text-red-400' : 'text-gray-400'}`}>
          ⏱ {formatTime(remainingMs)}
        </span>
      </div>

      {/* Requirements */}
      <div className="space-y-1 mb-3">
        {progress.map(req => {
          const pct = req.qty > 0 ? Math.min(100, (req.have / req.qty) * 100) : 0;
          const isMet = req.have >= req.qty;
          return (
            <div key={req.itemId}>
              <div className="flex items-center justify-between text-xs mb-0.5">
                <span className="flex items-center gap-1">
                  <span>{req.config?.emoji}</span>
                  <span className={isMet ? 'text-green-300' : 'text-gray-300'}>{req.config?.name ?? req.itemId}</span>
                </span>
                <span className={isMet ? 'text-green-400 font-bold' : 'text-gray-400'}>
                  {req.have}/{req.qty}
                </span>
              </div>
              <div className="w-full h-1 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${isMet ? 'bg-green-500' : 'bg-blue-500'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Rewards */}
      <div className="flex items-center gap-3 text-xs text-gray-300 mb-3">
        <span className="text-yellow-400 font-bold">+{formatGold(order.rewardGold)}G</span>
        <span className="text-purple-400">+{order.rewardPrestige} 声望</span>
        {order.rewardItems.map(ri => {
          const item = ITEM_MAP.get(ri.itemId);
          return item ? (
            <span key={ri.itemId} className="text-blue-300">{item.emoji} ×{ri.qty}</span>
          ) : null;
        })}
      </div>

      <button
        onClick={() => submitOrder(order.orderId)}
        disabled={!canComplete}
        className={`w-full py-2 rounded-lg text-sm font-bold transition-colors ${
          canComplete
            ? 'bg-green-600 hover:bg-green-500 text-white'
            : 'bg-gray-700 text-gray-500 cursor-not-allowed'
        }`}
      >
        {canComplete ? '交付订单 ✓' : '材料不足'}
      </button>
    </div>
  );
}
