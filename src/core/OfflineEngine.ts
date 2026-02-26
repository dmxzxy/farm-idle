/**
 * OfflineEngine
 * Calculates what happened while the player was away.
 */
import type { GameState, OfflineReport } from '../types';
import {
  OFFLINE_HALF_TIME_MIN,
  OFFLINE_DECAY_RATE,
  MIN_OFFLINE_EFFICIENCY,
  MAX_OFFLINE_EFFICIENCY,
  OFFLINE_MIRACLE_CHANCE,
  OFFLINE_LEGENDARY_MIRACLE_CHANCE,
  OFFLINE_MIRACLE_MULTIPLIER,
  OFFLINE_LEGENDARY_MULTIPLIER,
  STORAGE_PER_OFFLINE_HOUR,
  MAX_EFFECTIVE_OFFLINE_HOURS,
} from '../config/balance';
import { CROP_MAP } from '../config/crops';
import { BUILDING_MAP } from '../config/buildings';

// ── Sigmoid-based efficiency curve ──────────────────────────────────
function offlineEfficiency(offlineMinutes: number, extraOfflineBonus: number): number {
  const k = OFFLINE_DECAY_RATE;
  const T = OFFLINE_HALF_TIME_MIN;
  // Sigmoid: 1 / (1 + e^(k * (t - T)))   → gives ~0.5 at t=T
  const sigmoid = 1 / (1 + Math.exp(k * (offlineMinutes - T)));
  // Scale so efficiency is MAX at t≈0 and MIN floor
  const raw = MIN_OFFLINE_EFFICIENCY + (MAX_OFFLINE_EFFICIENCY - MIN_OFFLINE_EFFICIENCY) * (sigmoid / 0.5) * 0.5;
  return Math.min(MAX_OFFLINE_EFFICIENCY, Math.max(MIN_OFFLINE_EFFICIENCY, raw + extraOfflineBonus));
}

// ── Determine maximum effective offline hours based on storage ───────
function maxEffectiveOfflineMinutes(storageCapacity: number): number {
  const hours = Math.min(storageCapacity / STORAGE_PER_OFFLINE_HOUR, MAX_EFFECTIVE_OFFLINE_HOURS);
  return hours * 60;
}

// ── Get current offline efficiency bonus from buildings ──────────────
function getOfflineBuildingBonus(state: GameState): number {
  let bonus = 0;
  for (const bState of state.farm.buildings) {
    const config = BUILDING_MAP.get(bState.id);
    if (!config || bState.level === 0) continue;
    const lvlConfig = config.levels.find(l => l.level === bState.level);
    if (lvlConfig) bonus += lvlConfig.offlineBonus;
  }
  return bonus;
}

// ── Get current production bonus from buildings ──────────────────────
function getProductionBonus(state: GameState): number {
  let bonus = 0;
  for (const bState of state.farm.buildings) {
    const config = BUILDING_MAP.get(bState.id);
    if (!config || bState.level === 0) continue;
    const lvlConfig = config.levels.find(l => l.level === bState.level);
    if (lvlConfig) bonus += lvlConfig.productionBonus;
  }
  // Rebirth bonus
  bonus += state.player.rebirthBonus.productionMultiplier;
  return bonus;
}

// ── Estimate farm GPM (gold per minute) ─────────────────────────────
export function estimateFarmGPM(state: GameState): number {
  let gpm = 0;
  const prodBonus = 1 + getProductionBonus(state);
  for (const plot of state.farm.plots) {
    if (!plot.unlocked || !plot.cropId) continue;
    const crop = CROP_MAP.get(plot.cropId);
    if (!crop) continue;
    const baseGPM = crop.basePrice / crop.growthTimeMin;
    gpm += baseGPM * prodBonus;
  }
  return gpm;
}

// ── Main offline calculation ─────────────────────────────────────────
export function calculateOfflineGain(
  state: GameState,
  nowMs: number
): OfflineReport {
  const lastSave = state.lastSaveAt;
  const rawOfflineMs = nowMs - lastSave;
  const rawOfflineMin = rawOfflineMs / 60_000;

  if (rawOfflineMin < 1) {
    return {
      duration: rawOfflineMin,
      efficiency: 1,
      goldEarned: 0,
      itemsEarned: {},
      hadMiracleHarvest: false,
      miracleMultiplier: 1,
    };
  }

  const storageCapacity = state.farm.inventory.capacity;
  const maxMin = maxEffectiveOfflineMinutes(storageCapacity);
  const effectiveMin = Math.min(rawOfflineMin, maxMin);

  const offlineBuildingBonus = getOfflineBuildingBonus(state);
  const rebirthOfflineBonus = state.player.rebirthBonus.offlineEfficiencyBonus;
  const efficiency = offlineEfficiency(effectiveMin, offlineBuildingBonus + rebirthOfflineBonus);

  const farmGPM = estimateFarmGPM(state);
  let baseGold = farmGPM * effectiveMin * efficiency;

  // Random miracle
  let hadMiracleHarvest = false;
  let miracleMultiplier = 1;
  const rand = Math.random();
  if (rand < OFFLINE_LEGENDARY_MIRACLE_CHANCE) {
    miracleMultiplier = OFFLINE_LEGENDARY_MULTIPLIER;
    hadMiracleHarvest = true;
  } else if (rand < OFFLINE_LEGENDARY_MIRACLE_CHANCE + OFFLINE_MIRACLE_CHANCE) {
    miracleMultiplier = OFFLINE_MIRACLE_MULTIPLIER;
    hadMiracleHarvest = true;
  }
  baseGold *= miracleMultiplier;

  // Estimate items earned (simplified: proportional to plots)
  const itemsEarned: Record<string, number> = {};
  for (const plot of state.farm.plots) {
    if (!plot.unlocked || !plot.cropId) continue;
    const crop = CROP_MAP.get(plot.cropId);
    if (!crop) continue;
    const harvests = Math.floor((effectiveMin * efficiency) / crop.growthTimeMin);
    if (harvests > 0) {
      itemsEarned[plot.cropId] = (itemsEarned[plot.cropId] ?? 0) + harvests;
    }
  }

  // Check storage space available
  const usedSlots = Object.values(state.farm.inventory.items).reduce((a, b) => a + b, 0);
  const freeSlots = storageCapacity - usedSlots;
  const totalNewItems = Object.values(itemsEarned).reduce((a, b) => a + b, 0);
  const storageRatio = freeSlots <= 0 ? 0 : Math.min(1, freeSlots / Math.max(1, totalNewItems));

  // Scale earnings by available storage
  for (const k of Object.keys(itemsEarned)) {
    itemsEarned[k] = Math.floor(itemsEarned[k] * storageRatio);
  }
  const goldEarned = Math.floor(baseGold * storageRatio);

  return {
    duration: effectiveMin,
    efficiency,
    goldEarned,
    itemsEarned,
    hadMiracleHarvest,
    miracleMultiplier,
  };
}
