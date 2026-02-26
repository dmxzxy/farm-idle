import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { formatGold, formatNumber } from '../../utils/format';
import { prestigeRequired } from '../../core/GameEngine';

export default function StatsView() {
  const { player, farm } = useGameStore(s => ({ player: s.player, farm: s.farm }));
  const { stats, rebirthBonus } = player;

  const rows = [
    { label: '总收割次数', value: formatNumber(stats.totalHarvests) },
    { label: '星级作物收获', value: formatNumber(stats.starCropsHarvested) },
    { label: '总金币收入', value: `${formatGold(stats.totalGoldEarned)}G` },
    { label: '完成订单数', value: formatNumber(stats.totalOrdersCompleted) },
    { label: '总声望积累', value: formatNumber(stats.totalPrestigeEarned) },
    { label: '连续登录天数', value: `${stats.consecutiveLoginDays} 天` },
    { label: '累计游玩天数', value: `${stats.totalDaysPlayed} 天` },
    { label: '转生次数', value: `${stats.rebirthCount} 次` },
    { label: '仓库占用', value: `${Object.values(farm.inventory.items).reduce((a,b)=>a+b,0)}/${farm.inventory.capacity}` },
  ];

  const nextLevel = player.level + 1;
  const toNext = prestigeRequired(player.level);

  return (
    <div className="flex flex-col gap-4 pb-4">
      <h2 className="text-lg font-bold text-yellow-300">📊 农场统计</h2>

      {/* Level card */}
      <div className="bg-gradient-to-br from-purple-900/60 to-gray-800 rounded-xl border border-purple-700/50 p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-gray-400">当前等级</p>
            <p className="text-3xl font-bold text-purple-300">Lv{player.level}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">声望进度</p>
            <p className="text-lg font-bold text-white">{formatNumber(player.prestige)}<span className="text-sm text-gray-400">/{formatNumber(toNext)}</span></p>
          </div>
        </div>
        <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-purple-500 transition-all"
            style={{ width: `${toNext > 0 ? Math.min(100, (player.prestige / toNext) * 100) : 0}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">下一级需要 {formatNumber(Math.max(0, toNext - player.prestige))} 声望</p>
      </div>

      {/* Rebirth bonuses */}
      {stats.rebirthCount > 0 && (
        <div className="bg-orange-900/30 border border-orange-700/50 rounded-xl p-3">
          <p className="text-sm font-bold text-orange-300 mb-2">🔄 转生加成（第{stats.rebirthCount}次）</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <span className="text-gray-300">产量加成: <span className="text-green-400">+{Math.round(rebirthBonus.productionMultiplier * 100)}%</span></span>
            <span className="text-gray-300">离线效率: <span className="text-blue-400">+{Math.round(rebirthBonus.offlineEfficiencyBonus * 100)}%</span></span>
            <span className="text-gray-300">订单声望: <span className="text-purple-400">+{Math.round(rebirthBonus.orderPrestigeBonus * 100)}%</span></span>
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        {rows.map((row, i) => (
          <div key={row.label} className={`flex justify-between items-center px-4 py-3 ${i !== rows.length - 1 ? 'border-b border-gray-700' : ''}`}>
            <span className="text-sm text-gray-400">{row.label}</span>
            <span className="text-sm font-bold text-white">{row.value}</span>
          </div>
        ))}
      </div>

      {/* Farm name editor */}
      <FarmNameEditor />
    </div>
  );
}

function FarmNameEditor() {
  const { farmName, setFarmName } = useGameStore(s => ({ farmName: s.farm.farmName, setFarmName: s.setFarmName }));
  const [editing, setEditing] = React.useState(false);
  const [value, setValue] = React.useState(farmName);

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 p-4">
      <p className="text-xs text-gray-400 mb-2">农场名称</p>
      {editing ? (
        <div className="flex gap-2">
          <input
            value={value}
            onChange={e => setValue(e.target.value)}
            maxLength={20}
            className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-1.5 text-sm border border-gray-600 focus:outline-none focus:border-yellow-500"
          />
          <button
            onClick={() => { setFarmName(value); setEditing(false); }}
            className="px-3 py-1.5 bg-yellow-600 hover:bg-yellow-500 text-white text-sm rounded-lg"
          >确认</button>
          <button
            onClick={() => { setValue(farmName); setEditing(false); }}
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-lg"
          >取消</button>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <span className="text-white font-medium">{farmName}</span>
          <button
            onClick={() => setEditing(true)}
            className="text-xs text-blue-400 hover:text-blue-300"
          >修改</button>
        </div>
      )}
    </div>
  );
}
