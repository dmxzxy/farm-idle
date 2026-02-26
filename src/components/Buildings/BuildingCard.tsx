import React, { useState } from 'react';
import type { BuildingConfig, BuildingState } from '../../types';
import { useGameStore } from '../../store/gameStore';
import { formatGold } from '../../utils/format';
import { ITEM_MAP } from '../../config/crops';
import { RECIPES_BY_BUILDING } from '../../config/recipes';
import ProcessingPanel from './ProcessingPanel';

interface Props {
  config: BuildingConfig;
  state: BuildingState;
}

export default function BuildingCard({ config, state }: Props) {
  const { upgrade, gold, level: playerLevel } = useGameStore(s => ({
    upgrade: s.upgrade,
    gold: s.player.gold,
    level: s.player.level,
  }));

  const [showProcessing, setShowProcessing] = useState(false);

  const currentLevel = state.level;
  const currentLvlConfig = config.levels.find(l => l.level === currentLevel);
  const nextLvlConfig = config.levels.find(l => l.level === currentLevel + 1);
  const isMaxLevel = currentLevel >= config.maxLevel;
  const isBuilt = currentLevel > 0;

  const canAfford = nextLvlConfig
    ? gold >= nextLvlConfig.upgradeCostGold && playerLevel >= nextLvlConfig.unlockLevel
    : false;

  const recipes = RECIPES_BY_BUILDING.get(config.id) ?? [];
  const hasRecipes = recipes.length > 0 && isBuilt;

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{config.emoji}</span>
            <div>
              <h3 className="font-bold text-white text-sm">{config.name}</h3>
              <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                isBuilt ? 'bg-green-900 text-green-300' : 'bg-gray-700 text-gray-400'
              }`}>
                {isBuilt ? `Lv${currentLevel}` : '未建造'}
              </span>
            </div>
          </div>
          {hasRecipes && (
            <button
              onClick={() => setShowProcessing(!showProcessing)}
              className="px-2 py-1 bg-blue-700 hover:bg-blue-600 text-white text-xs rounded-lg"
            >
              {showProcessing ? '收起' : '加工'}
            </button>
          )}
        </div>

        {currentLvlConfig && (
          <p className="text-xs text-gray-400 mb-3">{currentLvlConfig.description}</p>
        )}

        {/* Upgrade section */}
        {!isMaxLevel && nextLvlConfig && (
          <div className="bg-gray-700/50 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-300">升级至 Lv{nextLvlConfig.level}</span>
              {nextLvlConfig.unlockLevel > playerLevel && (
                <span className="text-xs text-red-400">需要 Lv{nextLvlConfig.unlockLevel}</span>
              )}
            </div>
            {nextLvlConfig.newFeature && (
              <p className="text-xs text-yellow-300 mb-2">✨ {nextLvlConfig.newFeature}</p>
            )}
            <div className="flex items-center gap-2 mb-2">
              {nextLvlConfig.upgradeCostGold > 0 && (
                <span className={`text-xs font-bold ${gold >= nextLvlConfig.upgradeCostGold ? 'text-yellow-400' : 'text-red-400'}`}>
                  💰 {formatGold(nextLvlConfig.upgradeCostGold)}G
                </span>
              )}
              {nextLvlConfig.upgradeCostItems.map(req => {
                const item = ITEM_MAP.get(req.itemId);
                return (
                  <span key={req.itemId} className="text-xs text-gray-300">
                    {item?.emoji} ×{req.qty}
                  </span>
                );
              })}
            </div>
            <button
              onClick={() => upgrade(config.id)}
              disabled={!canAfford}
              className={`w-full py-1.5 rounded-lg text-sm font-bold transition-colors ${
                canAfford
                  ? 'bg-yellow-600 hover:bg-yellow-500 text-white'
                  : 'bg-gray-700 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isBuilt ? `升级 (${nextLvlConfig.description.split('，')[0]})` : '建造'}
            </button>
          </div>
        )}

        {isMaxLevel && (
          <div className="text-center text-xs text-green-400 mt-2">✅ 已达最高等级</div>
        )}
      </div>

      {/* Processing panel */}
      {showProcessing && hasRecipes && (
        <div className="border-t border-gray-700">
          <ProcessingPanel buildingId={config.id} buildingState={state} recipes={recipes} />
        </div>
      )}
    </div>
  );
}
