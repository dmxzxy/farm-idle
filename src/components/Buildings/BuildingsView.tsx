import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { BUILDINGS } from '../../config/buildings';
import BuildingCard from './BuildingCard';
import type { BuildingCategory } from '../../types';

const CATEGORY_LABELS: Record<BuildingCategory, string> = {
  efficiency:  '效率建筑',
  processing:  '加工建筑',
  production:  '生产建筑',
  functional:  '功能建筑',
};

const CATEGORY_ORDER: BuildingCategory[] = ['functional', 'efficiency', 'production', 'processing'];

export default function BuildingsView() {
  const buildingStates = useGameStore(s => s.farm.buildings);

  const grouped = CATEGORY_ORDER.map(cat => ({
    cat,
    buildings: BUILDINGS.filter(b => b.category === cat),
  }));

  return (
    <div className="flex flex-col gap-4 pb-4">
      <h2 className="text-lg font-bold text-yellow-300">🏗️ 建筑管理</h2>

      {grouped.map(({ cat, buildings }) => (
        <div key={cat}>
          <h3 className="text-sm font-bold text-gray-400 mb-2 uppercase tracking-wide">
            {CATEGORY_LABELS[cat]}
          </h3>
          <div className="flex flex-col gap-2">
            {buildings.map(config => {
              const bState = buildingStates.find(b => b.id === config.id);
              if (!bState) return null;
              return <BuildingCard key={config.id} config={config} state={bState} />;
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
