/**
 * GameEngine
 * Pure functions for all game-state mutations.
 * No side-effects – the Zustand store calls these and applies results.
 */
import { uuid } from '../utils/uuid';
import type {
  GameState,
  PlotState,
  BuildingState,
  OrderState,
  QualityLevel,
  PlayerStats,
} from '../types';
import { CROP_MAP, ITEM_MAP, CROPS as CROPS_LIST } from '../config/crops';
import { BUILDING_MAP } from '../config/buildings';
import { RECIPE_MAP } from '../config/recipes';
import {
  BASE_STAR_CROP_CHANCE,
  PRESTIGE_BASE,
  PRESTIGE_EXP,
  PRESTIGE_LINEAR,
  DAILY_PRESTIGE_CAP,
  PLOTS_AT_LEVEL,
  FERTILIZER_SPEED,
  WITHER_MULTIPLIER_NO_FARMHOUSE,
  ORDER_GOLD_MULTIPLIER,
  ORDER_ELITE_MULTIPLIER,
  ORDER_URGENT_MULTIPLIER,
} from '../config/balance';

// ── Helpers ──────────────────────────────────────────────────────────

export function prestigeRequired(level: number): number {
  if (level <= 0) return 1; // guard: avoid returning 0 which causes division-by-zero
  return Math.floor(PRESTIGE_BASE * Math.pow(level, PRESTIGE_EXP) + PRESTIGE_LINEAR * level);
}

export function totalPlotsForLevel(level: number): number {
  let total = 12;
  for (const [l, n] of Object.entries(PLOTS_AT_LEVEL)) {
    if (parseInt(l) <= level) total = n;
  }
  return total;
}

function getStarCropBonus(state: GameState): number {
  let bonus = 0;
  for (const bState of state.farm.buildings) {
    const config = BUILDING_MAP.get(bState.id);
    if (!config || bState.level === 0) continue;
    const lvl = config.levels.find(l => l.level === bState.level);
    if (lvl) bonus += lvl.starCropChanceBonus;
  }
  return bonus;
}

function getWitherMultiplier(state: GameState): number {
  const farmhouseState = state.farm.buildings.find(b => b.id === 'farmhouse');
  if (!farmhouseState || farmhouseState.level === 0) return WITHER_MULTIPLIER_NO_FARMHOUSE;
  if (farmhouseState.level >= 5) return Infinity; // never wither
  const multMap: Record<number, number> = { 1: 2, 2: 4, 3: 6, 4: 8 };
  return multMap[farmhouseState.level] ?? 2;
}

// ── Plot operations ──────────────────────────────────────────────────

export interface PlantResult {
  success: boolean;
  reason?: string;
  newPlot?: PlotState;
  newGold?: number;
}

export function plantCrop(
  state: GameState,
  plotId: number,
  cropId: string,
  fertilizerId: string | null
): PlantResult {
  const plot = state.farm.plots.find(p => p.id === plotId);
  if (!plot || !plot.unlocked) return { success: false, reason: '地块未解锁' };
  if (plot.cropId !== null) return { success: false, reason: '地块已种植' };

  const crop = CROP_MAP.get(cropId);
  if (!crop) return { success: false, reason: '未知作物' };
  if (crop.unlockLevel > state.player.level) return { success: false, reason: '等级不足' };

  // Seed cost (rough: basePrice * 0.5)
  const seedCost = Math.floor(crop.basePrice * 0.5);
  if (state.player.gold < seedCost) return { success: false, reason: `金币不足（需要 ${seedCost}G）` };

  const newPlot: PlotState = {
    ...plot,
    cropId,
    plantedAt: Date.now(),
    fertilized: fertilizerId !== null,
    fertilizerId,
    quality: 'normal',
  };

  return {
    success: true,
    newPlot,
    newGold: state.player.gold - seedCost,
  };
}

export interface HarvestResult {
  success: boolean;
  reason?: string;
  newPlot?: PlotState;
  itemId?: string;
  qty?: number;
  quality?: QualityLevel;
  goldEarned?: number;
}

export function harvestPlot(state: GameState, plotId: number, nowMs: number): HarvestResult {
  const plot = state.farm.plots.find(p => p.id === plotId);
  if (!plot || !plot.unlocked || !plot.cropId || plot.plantedAt === null) {
    return { success: false, reason: '无可收割作物' };
  }

  const crop = CROP_MAP.get(plot.cropId);
  if (!crop) return { success: false, reason: '未知作物' };

  // Growth time with fertilizer
  let growthMs = crop.growthTimeMin * 60_000;
  if (plot.fertilized && plot.fertilizerId) {
    const speedBonus = FERTILIZER_SPEED[plot.fertilizerId as keyof typeof FERTILIZER_SPEED] ?? 0;
    growthMs = growthMs / (1 + speedBonus);
  }

  const elapsed = nowMs - plot.plantedAt;
  if (elapsed < growthMs) {
    const remaining = Math.ceil((growthMs - elapsed) / 60_000);
    return { success: false, reason: `还需 ${remaining} 分钟` };
  }

  // Check wither
  const witherMultiplier = getWitherMultiplier(state);
  if (witherMultiplier !== Infinity && elapsed > growthMs * witherMultiplier) {
    // Crop has withered
    const clearedPlot: PlotState = { ...plot, cropId: null, plantedAt: null, fertilized: false, fertilizerId: null };
    return { success: false, reason: '作物已枯萎', newPlot: clearedPlot };
  }

  // Determine quality
  const starChance = BASE_STAR_CROP_CHANCE + getStarCropBonus(state);
  let quality: QualityLevel = 'normal';
  const roll = Math.random();
  if (roll < starChance * 0.1) quality = 'legendary';
  else if (roll < starChance) quality = 'star';

  const clearedPlot: PlotState = {
    ...plot,
    cropId: null,
    plantedAt: null,
    fertilized: false,
    fertilizerId: null,
    quality: 'normal',
  };

  const item = ITEM_MAP.get(plot.cropId);
  const basePrice = item?.basePrice ?? 0;
  const qualityMult = quality === 'star' ? 3.0 : quality === 'legendary' ? 8.0 : 1.0;

  return {
    success: true,
    newPlot: clearedPlot,
    itemId: plot.cropId,
    qty: 1,
    quality,
    goldEarned: 0, // items go to inventory; gold only on sell
  };
}

// ── Inventory operations ─────────────────────────────────────────────

export function addToInventory(
  items: Record<string, number>,
  capacity: number,
  itemId: string,
  qty: number
): { newItems: Record<string, number>; actualAdded: number } {
  const currentTotal = Object.values(items).reduce((a, b) => a + b, 0);
  const space = capacity - currentTotal;
  const actualAdded = Math.min(qty, space);
  if (actualAdded <= 0) return { newItems: items, actualAdded: 0 };
  return {
    newItems: { ...items, [itemId]: (items[itemId] ?? 0) + actualAdded },
    actualAdded,
  };
}

export function sellItems(
  state: GameState,
  itemId: string,
  qty: number
): { newItems: Record<string, number>; goldEarned: number } {
  const available = state.farm.inventory.items[itemId] ?? 0;
  const actualSell = Math.min(qty, available);
  if (actualSell <= 0) return { newItems: state.farm.inventory.items, goldEarned: 0 };

  const item = ITEM_MAP.get(itemId);
  const goldEarned = Math.floor((item?.basePrice ?? 0) * actualSell);
  const newItems = { ...state.farm.inventory.items, [itemId]: available - actualSell };
  return { newItems, goldEarned };
}

// ── Building operations ──────────────────────────────────────────────

export interface UpgradeResult {
  success: boolean;
  reason?: string;
  newBuilding?: BuildingState;
  newGold?: number;
  newItems?: Record<string, number>;
}

export function upgradeBuilding(state: GameState, buildingId: string): UpgradeResult {
  const bState = state.farm.buildings.find(b => b.id === buildingId);
  if (!bState) return { success: false, reason: '建筑不存在' };

  const config = BUILDING_MAP.get(buildingId);
  if (!config) return { success: false, reason: '建筑配置不存在' };

  const targetLevel = bState.level + 1;
  const lvlConfig = config.levels.find(l => l.level === targetLevel);
  if (!lvlConfig) return { success: false, reason: '已达最高等级' };

  if (state.player.level < lvlConfig.unlockLevel) {
    return { success: false, reason: `需要等级 ${lvlConfig.unlockLevel}` };
  }
  if (state.player.gold < lvlConfig.upgradeCostGold) {
    return { success: false, reason: `金币不足（需要 ${lvlConfig.upgradeCostGold}G）` };
  }

  // Check item requirements
  for (const req of lvlConfig.upgradeCostItems) {
    const have = state.farm.inventory.items[req.itemId] ?? 0;
    if (have < req.qty) {
      const item = ITEM_MAP.get(req.itemId);
      return { success: false, reason: `缺少材料：${item?.name ?? req.itemId} ×${req.qty}` };
    }
  }

  let newItems = { ...state.farm.inventory.items };
  for (const req of lvlConfig.upgradeCostItems) {
    newItems[req.itemId] = (newItems[req.itemId] ?? 0) - req.qty;
  }

  // Update capacity if it's a warehouse
  const newBuilding: BuildingState = {
    ...bState,
    level: targetLevel,
    processingQueue: bState.processingQueue,
  };

  return {
    success: true,
    newBuilding,
    newGold: state.player.gold - lvlConfig.upgradeCostGold,
    newItems,
  };
}

// ── Processing queue ─────────────────────────────────────────────────

export interface StartJobResult {
  success: boolean;
  reason?: string;
  newBuilding?: BuildingState;
  newItems?: Record<string, number>;
}

export function startProcessingJob(
  state: GameState,
  buildingId: string,
  recipeId: string,
  qty: number,
  nowMs: number
): StartJobResult {
  const bState = state.farm.buildings.find(b => b.id === buildingId);
  if (!bState || bState.level === 0) return { success: false, reason: '建筑未建造' };

  const config = BUILDING_MAP.get(buildingId);
  const lvlConfig = config?.levels.find(l => l.level === bState.level);
  if (!lvlConfig) return { success: false, reason: '建筑配置错误' };

  if (bState.processingQueue.length >= lvlConfig.capacity) {
    return { success: false, reason: '加工队列已满' };
  }

  const recipe = RECIPE_MAP.get(recipeId);
  if (!recipe) return { success: false, reason: '未知配方' };
  if (recipe.unlockLevel > state.player.level) return { success: false, reason: '等级不足' };

  // Check and consume inputs
  let newItems = { ...state.farm.inventory.items };
  for (const inp of recipe.inputs) {
    const need = inp.qty * qty;
    const have = newItems[inp.itemId] ?? 0;
    if (have < need) {
      const item = ITEM_MAP.get(inp.itemId);
      return { success: false, reason: `原料不足：${item?.name ?? inp.itemId} ×${need}` };
    }
    newItems[inp.itemId] = have - need;
  }

  const durationMs = (recipe.processingTimeMin / lvlConfig.speedMultiplier) * 60_000;
  const job = {
    jobId: uuid(),
    recipeId,
    startedAt: nowMs,
    finishesAt: nowMs + durationMs,
    qty,
  };

  const newBuilding: BuildingState = {
    ...bState,
    processingQueue: [...bState.processingQueue, job],
  };

  return { success: true, newBuilding, newItems };
}

export function collectFinishedJobs(
  state: GameState,
  buildingId: string,
  nowMs: number
): { newBuilding: BuildingState; newItems: Record<string, number>; collected: Array<{ recipeId: string; qty: number }> } {
  const bState = state.farm.buildings.find(b => b.id === buildingId);
  if (!bState) {
    const fallback: BuildingState = { id: buildingId, level: 0, processingQueue: [] };
    return { newBuilding: fallback, newItems: state.farm.inventory.items, collected: [] };
  }

  const config = BUILDING_MAP.get(buildingId);
  const lvlConfig = config?.levels.find(l => l.level === bState.level);

  let newItems = { ...state.farm.inventory.items };
  const remaining: typeof bState.processingQueue = [];
  const collected: Array<{ recipeId: string; qty: number }> = [];

  for (const job of bState.processingQueue) {
    if (job.finishesAt <= nowMs) {
      const recipe = RECIPE_MAP.get(job.recipeId);
      if (recipe) {
        const totalOut = recipe.outputQty * job.qty;
        const cap = state.farm.inventory.capacity;
        const used = Object.values(newItems).reduce((a, b) => a + b, 0);
        const canAdd = Math.min(totalOut, cap - used);
        if (canAdd > 0) {
          newItems[recipe.outputItemId] = (newItems[recipe.outputItemId] ?? 0) + canAdd;
          collected.push({ recipeId: job.recipeId, qty: canAdd });
        }
      }
    } else {
      remaining.push(job);
    }
  }

  const newBuilding: BuildingState = { ...bState, processingQueue: remaining };
  return { newBuilding, newItems, collected };
}

// ── Levelling ────────────────────────────────────────────────────────

export interface LevelUpResult {
  levelsGained: number;
  newLevel: number;
  newPrestige: number;
  newPlots: PlotState[];
}

export function tryLevelUp(state: GameState): LevelUpResult {
  let level = state.player.level;
  let prestige = state.player.prestige;
  let plots = state.farm.plots;
  let levelsGained = 0;

  while (true) {
    const required = prestigeRequired(level);
    if (prestige < required) break;
    prestige -= required;
    level++;
    levelsGained++;

    // Unlock new plots
    const targetPlots = totalPlotsForLevel(level);
    if (targetPlots > plots.length) {
      const additional: PlotState[] = [];
      for (let i = plots.length; i < targetPlots; i++) {
        additional.push({
          id: i,
          cropId: null,
          plantedAt: null,
          fertilized: false,
          fertilizerId: null,
          quality: 'normal',
          unlocked: true,
        });
      }
      plots = [...plots, ...additional];
    }
  }

  return { levelsGained, newLevel: level, newPrestige: prestige, newPlots: plots };
}

// ── Order generation ─────────────────────────────────────────────────

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateDailyOrders(state: GameState, nowMs: number): OrderState[] {
  const level = state.player.level;
  const orders: OrderState[] = [];

  // Available crops up to player level
  const available = CROPS_LIST.filter(c => c.unlockLevel <= level);
  if (available.length === 0) return [];

  const pick = () => available[Math.floor(Math.random() * available.length)];

  // 3 normal orders
  for (let i = 0; i < 3; i++) {
    const crop = pick();
    const qty = randomBetween(3, 10);
    const baseValue = crop.basePrice * qty;
    orders.push({
      orderId: uuid(),
      source: 'local',
      tier: 'normal',
      title: `收购 ${crop.name}`,
      requirements: [{ itemId: crop.id, qty }],
      rewardGold: Math.floor(baseValue * ORDER_GOLD_MULTIPLIER),
      rewardPrestige: randomBetween(50, 150),
      rewardItems: [],
      createdAt: nowMs,
      deadline: nowMs + 24 * 3600_000,
      completed: false,
      failed: false,
      participants: [],
    });
  }

  // 1 elite order (if level >= 6)
  if (level >= 6) {
    const crops = [pick(), pick()].filter((v, i, a) => a.findIndex(x => x.id === v.id) === i);
    const reqs = crops.map(c => ({ itemId: c.id, qty: randomBetween(5, 15) }));
    const baseValue = reqs.reduce((sum, r) => {
      const c = available.find(x => x.id === r.itemId);
      return sum + (c?.basePrice ?? 0) * r.qty;
    }, 0);
    orders.push({
      orderId: uuid(),
      source: 'local',
      tier: 'elite',
      title: `精品订单：混合采购`,
      requirements: reqs,
      rewardGold: Math.floor(baseValue * ORDER_ELITE_MULTIPLIER),
      rewardPrestige: randomBetween(300, 800),
      rewardItems: [],
      createdAt: nowMs,
      deadline: nowMs + 48 * 3600_000,
      completed: false,
      failed: false,
      participants: [],
    });
  }

  return orders;
}

export function completeOrder(
  state: GameState,
  orderId: string
): { success: boolean; reason?: string; newItems: Record<string, number>; goldEarned: number; prestigeEarned: number } {
  const order = state.farm.activeOrders.find(o => o.orderId === orderId);
  if (!order || order.completed || order.failed) {
    return { success: false, reason: '订单不存在或已完成', newItems: state.farm.inventory.items, goldEarned: 0, prestigeEarned: 0 };
  }

  const nowMs = Date.now();
  if (nowMs > order.deadline) {
    return { success: false, reason: '订单已过期', newItems: state.farm.inventory.items, goldEarned: 0, prestigeEarned: 0 };
  }

  let newItems = { ...state.farm.inventory.items };
  for (const req of order.requirements) {
    const have = newItems[req.itemId] ?? 0;
    if (have < req.qty) {
      const item = ITEM_MAP.get(req.itemId);
      return { success: false, reason: `物品不足：${item?.name ?? req.itemId} ×${req.qty}（当前 ${have}）`, newItems: state.farm.inventory.items, goldEarned: 0, prestigeEarned: 0 };
    }
    newItems[req.itemId] = have - req.qty;
  }

  // Prestige daily cap
  const remainingPrestigeCap = DAILY_PRESTIGE_CAP - state.player.dailyPrestigeEarned;
  const prestigeEarned = Math.min(order.rewardPrestige, remainingPrestigeCap);

  return {
    success: true,
    newItems,
    goldEarned: order.rewardGold,
    prestigeEarned,
  };
}

// ── Stats helpers ────────────────────────────────────────────────────

export function updateLoginStreak(stats: PlayerStats): PlayerStats {
  const today = new Date().toISOString().slice(0, 10);
  if (stats.lastLoginDate === today) return stats;

  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const consecutive = stats.lastLoginDate === yesterday
    ? stats.consecutiveLoginDays + 1
    : 1;

  return {
    ...stats,
    lastLoginDate: today,
    consecutiveLoginDays: consecutive,
    totalDaysPlayed: stats.totalDaysPlayed + 1,
  };
}
