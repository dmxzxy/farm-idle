import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { formatTime, formatGold, formatPercent } from '../../utils/format';
import { ITEM_MAP } from '../../config/crops';

export default function OfflineModal() {
  const { offlineReport, showOfflineModal, dismissOfflineModal } = useGameStore(s => ({
    offlineReport: s.offlineReport,
    showOfflineModal: s.showOfflineModal,
    dismissOfflineModal: s.dismissOfflineModal,
  }));

  if (!showOfflineModal || !offlineReport) return null;

  const durationMs = offlineReport.duration * 60_000;
  const itemEntries = Object.entries(offlineReport.itemsEarned).filter(([, qty]) => qty > 0);

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-2xl shadow-2xl border border-yellow-500/50 max-w-md w-full p-6">
        <h2 className="text-2xl font-bold text-yellow-400 mb-1 text-center">
          🌙 离线收益
        </h2>
        <p className="text-gray-400 text-sm text-center mb-4">
          离开了 {formatTime(durationMs)}，效率 {formatPercent(offlineReport.efficiency)}
        </p>

        {offlineReport.hadMiracleHarvest && (
          <div className="bg-yellow-900/50 border border-yellow-500 rounded-lg p-3 mb-4 text-center">
            <span className="text-yellow-300 font-bold">
              {offlineReport.miracleMultiplier >= 3 ? '🌟 传说丰收！' : '✨ 丰收奇迹！'} ×{offlineReport.miracleMultiplier}
            </span>
          </div>
        )}

        <div className="space-y-2 mb-4">
          <div className="flex justify-between items-center bg-gray-700/50 rounded-lg px-4 py-2">
            <span className="text-gray-300">💰 金币收益</span>
            <span className="text-yellow-400 font-bold">+{formatGold(offlineReport.goldEarned)}G</span>
          </div>

          {itemEntries.length > 0 && (
            <div className="bg-gray-700/50 rounded-lg px-4 py-2">
              <p className="text-gray-300 text-sm mb-2">📦 收获物品</p>
              <div className="grid grid-cols-2 gap-1">
                {itemEntries.map(([itemId, qty]) => {
                  const item = ITEM_MAP.get(itemId);
                  return (
                    <div key={itemId} className="flex items-center gap-1 text-sm">
                      <span>{item?.emoji ?? '📦'}</span>
                      <span className="text-gray-200">{item?.name ?? itemId}</span>
                      <span className="text-green-400 ml-auto">×{qty}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={dismissOfflineModal}
          className="w-full py-3 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-bold rounded-xl transition-colors"
        >
          太好了，收下！
        </button>
      </div>
    </div>
  );
}
