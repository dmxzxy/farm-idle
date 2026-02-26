import React from 'react';
import { useGameStore } from '../../store/gameStore';
import PlotCell from './PlotCell';
import CropPicker from './CropPicker';
import { totalPlotsForLevel } from '../../core/GameEngine';
import { CROP_MAP } from '../../config/crops';

export default function FarmView() {
  const { plots, level, harvestAll, farmName } = useGameStore(s => ({
    plots: s.farm.plots,
    level: s.player.level,
    harvestAll: s.harvestAll,
    farmName: s.farm.farmName,
  }));

  const unlockedCount = totalPlotsForLevel(level);
  const displayPlots = plots.slice(0, unlockedCount);

  // Calculate grid columns
  const cols = displayPlots.length <= 12 ? 4 : displayPlots.length <= 20 ? 5 : displayPlots.length <= 30 ? 6 : displayPlots.length <= 42 ? 7 : 8;

  const readyCount = displayPlots.filter(p => {
    if (!p.cropId || !p.plantedAt) return false;
    const crop = CROP_MAP.get(p.cropId);
    if (!crop) return false;
    return (Date.now() - p.plantedAt) >= crop.growthTimeMin * 60_000;
  }).length;

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Farm header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-yellow-300">🌾 {farmName}</h2>
        <div className="flex gap-2">
          {readyCount > 0 && (
            <button
              onClick={harvestAll}
              className="px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white text-sm font-bold rounded-lg transition-colors"
            >
              一键收割 ({readyCount})
            </button>
          )}
        </div>
      </div>

      {/* Crop picker */}
      <CropPicker />

      {/* Farm grid */}
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {displayPlots.map(plot => (
          <PlotCell key={plot.id} plot={plot} />
        ))}
      </div>

      <p className="text-xs text-gray-500 text-center">
        已解锁 {unlockedCount} 块地 · 升级可解锁更多
      </p>
    </div>
  );
}
