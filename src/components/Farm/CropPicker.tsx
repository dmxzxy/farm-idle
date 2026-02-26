import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { CROPS } from '../../config/crops';
import { formatDuration, formatGold } from '../../utils/format';

export default function CropPicker() {
  const { level, selectedCropId, setSelectedCrop } = useGameStore(s => ({
    level: s.player.level,
    selectedCropId: s.selectedCropId,
    setSelectedCrop: s.setSelectedCrop,
  }));

  const available = CROPS.filter(c => c.unlockLevel <= level);
  const locked = CROPS.filter(c => c.unlockLevel > level).slice(0, 3);

  return (
    <div className="bg-gray-800 rounded-xl p-3">
      <h3 className="text-sm font-bold text-gray-300 mb-2">选择种子</h3>
      <div className="flex flex-wrap gap-2 mb-2">
        {available.map(crop => {
          const seedCost = Math.floor(crop.basePrice * 0.5);
          const isSelected = selectedCropId === crop.id;
          return (
            <button
              key={crop.id}
              onClick={() => setSelectedCrop(isSelected ? null : crop.id)}
              className={`flex flex-col items-center p-2 rounded-lg border transition-all text-xs ${
                isSelected
                  ? 'border-yellow-400 bg-yellow-900/40 text-yellow-300'
                  : 'border-gray-600 bg-gray-700/50 text-gray-300 hover:border-gray-400'
              }`}
              title={`${crop.name} | 成熟: ${formatDuration(crop.growthTimeMin)} | 售价: ${formatGold(crop.basePrice)}G | 种子: ${seedCost}G`}
            >
              <span className="text-xl">{crop.emoji}</span>
              <span className="mt-0.5">{crop.name}</span>
              <span className="text-gray-400">{formatDuration(crop.growthTimeMin)}</span>
            </button>
          );
        })}
      </div>
      {locked.length > 0 && (
        <div className="flex gap-2">
          {locked.map(crop => (
            <div
              key={crop.id}
              className="flex flex-col items-center p-2 rounded-lg border border-gray-700 bg-gray-800/50 text-xs text-gray-600"
            >
              <span className="text-xl grayscale opacity-50">{crop.emoji}</span>
              <span className="mt-0.5">Lv{crop.unlockLevel}</span>
            </div>
          ))}
          <div className="flex items-center text-xs text-gray-600 px-1">···</div>
        </div>
      )}
    </div>
  );
}
