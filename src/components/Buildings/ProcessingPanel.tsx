import React, { useEffect, useState } from 'react';
import type { BuildingState, RecipeConfig } from '../../types';
import { useGameStore } from '../../store/gameStore';
import { ITEM_MAP } from '../../config/crops';
import { BUILDING_MAP } from '../../config/buildings';
import { formatTime, formatGold } from '../../utils/format';

interface Props {
  buildingId: string;
  buildingState: BuildingState;
  recipes: RecipeConfig[];
}

export default function ProcessingPanel({ buildingId, buildingState, recipes }: Props) {
  const { startJob, collectJobs, items, playerLevel } = useGameStore(s => ({
    startJob: s.startJob,
    collectJobs: s.collectJobs,
    items: s.farm.inventory.items,
    playerLevel: s.player.level,
  }));

  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const buildingConfig = BUILDING_MAP.get(buildingId);
  const lvlConfig = buildingConfig?.levels.find(l => l.level === buildingState.level);
  const queueCapacity = lvlConfig?.capacity ?? 5;

  const availableRecipes = recipes.filter(r => r.unlockLevel <= playerLevel);
  const finishedJobs = buildingState.processingQueue.filter(j => j.finishesAt <= now);

  const canMakeRecipe = (recipe: RecipeConfig) => {
    return recipe.inputs.every(inp => (items[inp.itemId] ?? 0) >= inp.qty);
  };

  return (
    <div className="p-3 space-y-3">
      {/* Active queue */}
      {buildingState.processingQueue.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-400">加工队列 ({buildingState.processingQueue.length}/{queueCapacity})</span>
            {finishedJobs.length > 0 && (
              <button
                onClick={() => collectJobs(buildingId)}
                className="px-2 py-0.5 bg-green-700 hover:bg-green-600 text-white text-xs rounded"
              >
                收取 ({finishedJobs.length})
              </button>
            )}
          </div>
          <div className="space-y-1">
            {buildingState.processingQueue.map(job => {
              const recipe = recipes.find(r => r.id === job.recipeId);
              const isDone = job.finishesAt <= now;
              const remaining = job.finishesAt - now;
              const total = job.finishesAt - job.startedAt;
              const pct = isDone ? 100 : Math.min(100, ((total - remaining) / total) * 100);
              const output = ITEM_MAP.get(recipe?.outputItemId ?? '');
              return (
                <div key={job.jobId} className="bg-gray-700/50 rounded-lg p-2">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-gray-200">
                      {output?.emoji} {recipe?.name ?? job.recipeId} ×{job.qty}
                    </span>
                    <span className={isDone ? 'text-green-400 font-bold' : 'text-gray-400'}>
                      {isDone ? '完成！' : formatTime(remaining)}
                    </span>
                  </div>
                  <div className="w-full h-1 bg-gray-600 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${isDone ? 'bg-green-500' : 'bg-blue-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recipe list */}
      <div>
        <p className="text-xs text-gray-400 mb-2">可加工配方</p>
        <div className="space-y-2">
          {availableRecipes.map(recipe => {
            const output = ITEM_MAP.get(recipe.outputItemId);
            const canMake = canMakeRecipe(recipe);
            const isQueueFull = buildingState.processingQueue.length >= queueCapacity;
            const inputValue = recipe.inputs.reduce((sum, inp) => sum + (ITEM_MAP.get(inp.itemId)?.basePrice ?? 0) * inp.qty, 0);
            const outputValue = (output?.basePrice ?? 0) * recipe.outputQty;
            const ratio = inputValue > 0 ? (outputValue / inputValue).toFixed(1) : '?';

            return (
              <div key={recipe.id} className={`bg-gray-700/30 rounded-lg p-2 border ${canMake ? 'border-gray-600' : 'border-gray-700/50'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-1 mb-1">
                      <span>{output?.emoji}</span>
                      <span className="text-sm font-medium text-white">{recipe.name}</span>
                      <span className="text-xs text-green-400 ml-auto">×{ratio} 增值</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {recipe.inputs.map(inp => {
                        const item = ITEM_MAP.get(inp.itemId);
                        const have = items[inp.itemId] ?? 0;
                        const enough = have >= inp.qty;
                        return (
                          <span key={inp.itemId} className={`text-xs px-1 rounded ${enough ? 'text-gray-300' : 'text-red-400'}`}>
                            {item?.emoji} {item?.name} ×{inp.qty} ({have}有)
                          </span>
                        );
                      })}
                      <span className="text-xs text-blue-300">→ {formatTime(recipe.processingTimeMin * 60_000)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => startJob(buildingId, recipe.id, 1)}
                    disabled={!canMake || isQueueFull}
                    className={`px-2 py-1 text-xs rounded font-medium transition-colors shrink-0 ${
                      canMake && !isQueueFull
                        ? 'bg-blue-700 hover:bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    加工
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
