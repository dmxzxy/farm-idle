import React, { useState, useEffect } from 'react';
import type { PlotState } from '../../types';
import { CROP_MAP } from '../../config/crops';
import { useGameStore } from '../../store/gameStore';
import { formatTime } from '../../utils/format';
import {
  FERTILIZER_SPEED,
  WITHER_MULTIPLIER_NO_FARMHOUSE,
} from '../../config/balance';

interface Props {
  plot: PlotState;
}

function useGrowthProgress(plot: PlotState, farmhouseLevel: number): {
  progress: number;
  ready: boolean;
  withered: boolean;
  remainingMs: number;
} {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!plot.cropId || !plot.plantedAt) {
    return { progress: 0, ready: false, withered: false, remainingMs: 0 };
  }

  const crop = CROP_MAP.get(plot.cropId);
  if (!crop) return { progress: 0, ready: false, withered: false, remainingMs: 0 };

  let growthMs = crop.growthTimeMin * 60_000;
  if (plot.fertilized && plot.fertilizerId) {
    const speedBonus = FERTILIZER_SPEED[plot.fertilizerId as keyof typeof FERTILIZER_SPEED] ?? 0;
    growthMs = growthMs / (1 + speedBonus);
  }

  const elapsed = now - plot.plantedAt;
  const progress = Math.min(1, elapsed / growthMs);
  const ready = elapsed >= growthMs;

  const witherMult = farmhouseLevel === 0
    ? WITHER_MULTIPLIER_NO_FARMHOUSE
    : farmhouseLevel >= 5 ? Infinity : [2, 4, 6, 8][farmhouseLevel - 1] ?? 2;

  const withered = witherMult !== Infinity && elapsed > growthMs * witherMult;
  const remainingMs = Math.max(0, growthMs - elapsed);

  return { progress, ready, withered, remainingMs };
}

export default function PlotCell({ plot }: Props) {
  const { plant, harvest, selectedCropId, farmhouseLevel } = useGameStore(s => ({
    plant: s.plant,
    harvest: s.harvest,
    selectedCropId: s.selectedCropId,
    farmhouseLevel: s.farm.buildings.find(b => b.id === 'farmhouse')?.level ?? 0,
  }));

  const { progress, ready, withered, remainingMs } = useGrowthProgress(plot, farmhouseLevel);

  if (!plot.unlocked) {
    return (
      <div className="aspect-square rounded-lg bg-gray-800 border border-gray-700/50 flex items-center justify-center text-gray-700 text-xs">
        🔒
      </div>
    );
  }

  const crop = plot.cropId ? CROP_MAP.get(plot.cropId) : null;

  const handleClick = () => {
    if (plot.cropId) {
      harvest(plot.id);
    } else {
      plant(plot.id);
    }
  };

  // Cell bg colour
  let cellClass = 'bg-amber-900/40 border-amber-800/60 hover:border-yellow-600';
  if (withered) cellClass = 'bg-gray-700/60 border-gray-600';
  else if (ready) cellClass = 'bg-green-900/60 border-green-500 animate-pulse-slow';
  else if (plot.cropId) cellClass = 'bg-amber-800/40 border-amber-700/60';
  else if (selectedCropId) cellClass = 'bg-amber-900/40 border-yellow-600/60 hover:border-yellow-400 cursor-pointer';

  const progressPercent = Math.round(progress * 100);

  return (
    <button
      onClick={handleClick}
      className={`aspect-square rounded-lg border transition-all relative overflow-hidden flex flex-col items-center justify-center ${cellClass}`}
    >
      {/* Growth progress bar */}
      {plot.cropId && !ready && !withered && (
        <div
          className="absolute bottom-0 left-0 right-0 bg-green-700/40 transition-all duration-1000"
          style={{ height: `${progressPercent}%` }}
        />
      )}

      <div className="relative z-10 flex flex-col items-center">
        {withered ? (
          <span className="text-2xl">💀</span>
        ) : crop ? (
          <>
            <span className={`text-2xl ${ready ? 'animate-bounce-sm' : ''}`}>{crop.emoji}</span>
            {!ready && (
              <span className="text-xs text-gray-300 mt-0.5 bg-black/40 px-1 rounded">
                {formatTime(remainingMs)}
              </span>
            )}
            {ready && (
              <span className="text-xs text-green-300 font-bold mt-0.5">收割!</span>
            )}
          </>
        ) : (
          <span className="text-gray-600 text-lg">＋</span>
        )}
        {plot.fertilized && !ready && !withered && (
          <span className="absolute -top-1 -right-1 text-xs">💊</span>
        )}
      </div>
    </button>
  );
}
