import React from 'react';
import { useGameStore } from '../../store/gameStore';
import OrderCard from './OrderCard';
import { formatTime } from '../../utils/format';

export default function OrdersView() {
  const { orders, refreshOrders, lastRefreshAt, dailyPrestigeEarned } = useGameStore(s => ({
    orders: s.farm.activeOrders,
    refreshOrders: s.refreshOrders,
    lastRefreshAt: s.farm.lastOrderRefreshAt,
    dailyPrestigeEarned: s.player.dailyPrestigeEarned,
  }));

  const nextRefreshMs = lastRefreshAt > 0 ? lastRefreshAt + 24 * 3600_000 - Date.now() : 0;
  const pendingOrders = orders.filter(o => !o.completed && !o.failed);
  const completedOrders = orders.filter(o => o.completed);

  return (
    <div className="flex flex-col gap-3 pb-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-yellow-300">📋 订单系统</h2>
        <div className="text-right">
          <p className="text-xs text-gray-400">今日声望 {dailyPrestigeEarned}/1000</p>
          {nextRefreshMs > 0 && (
            <p className="text-xs text-gray-500">刷新倒计时 {formatTime(Math.max(0, nextRefreshMs))}</p>
          )}
        </div>
      </div>

      {/* Daily prestige cap */}
      <div className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-purple-500 transition-all"
          style={{ width: `${Math.min(100, (dailyPrestigeEarned / 1000) * 100)}%` }}
        />
      </div>

      {orders.length === 0 ? (
        <div className="text-center text-gray-500 py-12">
          <div className="text-4xl mb-2">📭</div>
          <p>暂无订单</p>
          <button
            onClick={refreshOrders}
            className="mt-3 px-4 py-2 bg-blue-700 hover:bg-blue-600 text-white text-sm rounded-lg"
          >
            刷新订单
          </button>
        </div>
      ) : (
        <>
          {pendingOrders.length > 0 && (
            <div>
              <p className="text-xs text-gray-400 mb-2 font-medium">进行中的订单</p>
              <div className="flex flex-col gap-2">
                {pendingOrders.map(o => <OrderCard key={o.orderId} order={o} />)}
              </div>
            </div>
          )}

          {completedOrders.length > 0 && (
            <div>
              <p className="text-xs text-gray-400 mb-2 font-medium">已完成 ({completedOrders.length})</p>
              <div className="flex flex-col gap-2">
                {completedOrders.map(o => <OrderCard key={o.orderId} order={o} />)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
