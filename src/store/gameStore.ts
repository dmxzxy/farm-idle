import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  GameState,
  FarmState,
  PlayerProfile,
  PlotState,
  BuildingState,
  ActiveView,
  OfflineReport,
  Notification,
  OrderState,
} from '../types';
import { BUILDINGS, INITIAL_BUILDING_LEVELS } from '../config/buildings';
import {
  plantCrop,
  harvestPlot,
  sellItems,
  upgradeBuilding,
  startProcessingJob,
  collectFinishedJobs,
  tryLevelUp,
  generateDailyOrders,
  completeOrder,
  updateLoginStreak,
  prestigeRequired,
  totalPlotsForLevel,
} from '../core/GameEngine';
import { calculateOfflineGain } from '../core/OfflineEngine';
import { uuid } from '../utils/uuid';

// ── Initial state ─────────────────────────────────────────────────────

function createInitialPlots(count: number): PlotState[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    cropId: null,
    plantedAt: null,
    fertilized: false,
    fertilizerId: null,
    quality: 'normal' as const,
    unlocked: i < 12,
  }));
}

function createInitialBuildings(): BuildingState[] {
  return BUILDINGS.map(b => ({
    id: b.id,
    level: INITIAL_BUILDING_LEVELS[b.id] ?? 0,
    processingQueue: [],
  }));
}

function createNewGame(): GameState {
  const nowMs = Date.now();
  const today = new Date().toISOString().slice(0, 10);

  const farm: FarmState = {
    farmId: uuid(),
    ownerId: 'local',
    coOwners: [],
    farmName: '我的小农场',
    plots: createInitialPlots(100),
    buildings: createInitialBuildings(),
    inventory: { items: {}, capacity: 50 },
    visitorEnabled: false,
    lastSnapshotAt: nowMs,
    snapshotVersion: 0,
    activeOrders: [],
    completedOrderIds: [],
    lastOrderRefreshAt: 0,
  };

  const player: PlayerProfile = {
    playerId: 'local',
    displayName: '农场主',
    level: 1,
    prestige: 0,
    prestigeToNextLevel: prestigeRequired(1),
    gold: 100,
    gems: 0,
    farmIds: [farm.farmId],
    friends: [],
    guildId: null,
    clientTime: nowMs,
    serverTime: null,
    stats: {
      totalHarvests: 0,
      totalGoldEarned: 0,
      totalOrdersCompleted: 0,
      totalPrestigeEarned: 0,
      consecutiveLoginDays: 1,
      lastLoginDate: today,
      firstLoginDate: today,
      totalDaysPlayed: 1,
      rebirthCount: 0,
      starCropsHarvested: 0,
    },
    rebirthBonus: {
      productionMultiplier: 0,
      offlineEfficiencyBonus: 0,
      orderPrestigeBonus: 0,
      unlockedCrops: [],
    },
    tutorialStep: 0,
    dailyPrestigeEarned: 0,
    lastDailyPrestigeReset: today,
  };

  return { player, farm, version: 1, lastSaveAt: nowMs };
}

// ── Store interface ──────────────────────────────────────────────────

interface UIState {
  activeView: ActiveView;
  selectedCropId: string | null;
  selectedFertilizerId: string | null;
  offlineReport: OfflineReport | null;
  notifications: Notification[];
  showOfflineModal: boolean;
  tick: number; // incremented every second for re-renders
}

interface GameStore extends GameState, UIState {
  // UI actions
  setActiveView: (view: ActiveView) => void;
  setSelectedCrop: (cropId: string | null) => void;
  setSelectedFertilizer: (id: string | null) => void;
  dismissOfflineModal: () => void;
  addNotification: (msg: string, type: Notification['type']) => void;
  removeNotification: (id: string) => void;
  advanceTutorial: () => void;

  // Game actions
  plant: (plotId: number) => void;
  harvest: (plotId: number) => void;
  harvestAll: () => void;
  sell: (itemId: string, qty: number) => void;
  sellAll: () => void;
  upgrade: (buildingId: string) => void;
  startJob: (buildingId: string, recipeId: string, qty: number) => void;
  collectJobs: (buildingId: string) => void;
  submitOrder: (orderId: string) => void;
  refreshOrders: () => void;
  claimOfflineGain: () => void;
  tick1s: () => void;
  setFarmName: (name: string) => void;
}

// ── Store ─────────────────────────────────────────────────────────────

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      // State
      ...createNewGame(),
      activeView: 'farm',
      selectedCropId: null,
      selectedFertilizerId: null,
      offlineReport: null,
      notifications: [],
      showOfflineModal: false,
      tick: 0,

      // ── UI actions ─────────────────────────────────────────────────
      setActiveView: (view) => set({ activeView: view }),
      setSelectedCrop: (cropId) => set({ selectedCropId: cropId }),
      setSelectedFertilizer: (id) => set({ selectedFertilizerId: id }),
      dismissOfflineModal: () => set({ showOfflineModal: false, offlineReport: null }),

      addNotification: (msg, type) => {
        const notif: Notification = { id: uuid(), message: msg, type, timestamp: Date.now(), duration: 3000 };
        set(s => ({ notifications: [...s.notifications.slice(-9), notif] }));
        setTimeout(() => get().removeNotification(notif.id), notif.duration);
      },

      removeNotification: (id) =>
        set(s => ({ notifications: s.notifications.filter(n => n.id !== id) })),

      advanceTutorial: () =>
        set(s => ({ player: { ...s.player, tutorialStep: s.player.tutorialStep + 1 } })),

      // ── Plant ──────────────────────────────────────────────────────
      plant: (plotId) => {
        const s = get();
        const cropId = s.selectedCropId;
        if (!cropId) { s.addNotification('请先选择作物', 'warning'); return; }

        const result = plantCrop(s, plotId, cropId, s.selectedFertilizerId);
        if (!result.success) { s.addNotification(result.reason ?? '种植失败', 'error'); return; }

        set(prev => ({
          farm: {
            ...prev.farm,
            plots: prev.farm.plots.map(p => p.id === plotId ? result.newPlot! : p),
          },
          player: { ...prev.player, gold: result.newGold! },
        }));

        // Advance tutorial
        if (s.player.tutorialStep === 0) get().advanceTutorial();
      },

      // ── Harvest ────────────────────────────────────────────────────
      harvest: (plotId) => {
        const s = get();
        const nowMs = Date.now();
        const result = harvestPlot(s, plotId, nowMs);

        if (!result.success) {
          if (result.newPlot) {
            // Crop withered – clear it
            set(prev => ({
              farm: { ...prev.farm, plots: prev.farm.plots.map(p => p.id === plotId ? result.newPlot! : p) },
            }));
            s.addNotification('作物已枯萎', 'warning');
          } else {
            s.addNotification(result.reason ?? '收割失败', 'error');
          }
          return;
        }

        const itemId = result.itemId!;
        const { newItems, actualAdded } = addToInventoryHelper(s.farm.inventory.items, s.farm.inventory.capacity, itemId, 1);

        if (actualAdded === 0) { s.addNotification('仓库已满！请先出售部分物品', 'warning'); return; }

        const quality = result.quality ?? 'normal';
        const qualityLabel = quality === 'star' ? ' ⭐' : quality === 'legendary' ? ' 🌟' : '';

        set(prev => ({
          farm: {
            ...prev.farm,
            plots: prev.farm.plots.map(p => p.id === plotId ? result.newPlot! : p),
            inventory: { ...prev.farm.inventory, items: newItems },
          },
          player: {
            ...prev.player,
            stats: {
              ...prev.player.stats,
              totalHarvests: prev.player.stats.totalHarvests + 1,
              starCropsHarvested: prev.player.stats.starCropsHarvested + (quality !== 'normal' ? 1 : 0),
            },
          },
        }));

        // Advance tutorial after first harvest
        if (s.player.tutorialStep === 1) get().advanceTutorial();
        s.addNotification(`收割成功${qualityLabel}`, 'success');
      },

      // ── Harvest all ────────────────────────────────────────────────
      harvestAll: () => {
        const s = get();
        const nowMs = Date.now();
        let plots = [...s.farm.plots];
        let items = { ...s.farm.inventory.items };
        let totalHarvests = 0;
        let starHarvests = 0;

        for (const plot of plots) {
          if (!plot.cropId) continue;
          const result = harvestPlot({ ...s, farm: { ...s.farm, plots } }, plot.id, nowMs);
          if (result.success && result.itemId) {
            const { newItems, actualAdded } = addToInventoryHelper(items, s.farm.inventory.capacity, result.itemId, 1);
            if (actualAdded === 0) break;
            items = newItems;
            plots = plots.map(p => p.id === plot.id ? result.newPlot! : p);
            totalHarvests++;
            if (result.quality !== 'normal') starHarvests++;
          } else if (result.newPlot) {
            plots = plots.map(p => p.id === plot.id ? result.newPlot! : p);
          }
        }

        if (totalHarvests === 0) { s.addNotification('没有可收割的作物', 'info'); return; }

        set(prev => ({
          farm: { ...prev.farm, plots, inventory: { ...prev.farm.inventory, items } },
          player: {
            ...prev.player,
            stats: {
              ...prev.player.stats,
              totalHarvests: prev.player.stats.totalHarvests + totalHarvests,
              starCropsHarvested: prev.player.stats.starCropsHarvested + starHarvests,
            },
          },
        }));
        s.addNotification(`一键收割 ${totalHarvests} 个作物！`, 'success');
      },

      // ── Sell ───────────────────────────────────────────────────────
      sell: (itemId, qty) => {
        const s = get();
        const result = sellItems(s, itemId, qty);
        const earned = result.goldEarned;
        if (earned === 0) { s.addNotification('没有可出售的物品', 'info'); return; }

        set(prev => ({
          farm: { ...prev.farm, inventory: { ...prev.farm.inventory, items: result.newItems } },
          player: {
            ...prev.player,
            gold: prev.player.gold + earned,
            stats: { ...prev.player.stats, totalGoldEarned: prev.player.stats.totalGoldEarned + earned },
          },
        }));
        s.addNotification(`出售获得 +${earned}G`, 'success');
        if (s.player.tutorialStep === 2) get().advanceTutorial();
      },

      // ── Sell all ───────────────────────────────────────────────────
      sellAll: () => {
        const s = get();
        let totalGold = 0;
        let newItems = { ...s.farm.inventory.items };
        for (const [itemId, qty] of Object.entries(newItems)) {
          if (qty <= 0) continue;
          const result = sellItems({ ...s, farm: { ...s.farm, inventory: { ...s.farm.inventory, items: newItems } } }, itemId, qty);
          newItems = result.newItems;
          totalGold += result.goldEarned;
        }
        if (totalGold === 0) { s.addNotification('仓库是空的', 'info'); return; }

        set(prev => ({
          farm: { ...prev.farm, inventory: { ...prev.farm.inventory, items: newItems } },
          player: {
            ...prev.player,
            gold: prev.player.gold + totalGold,
            stats: { ...prev.player.stats, totalGoldEarned: prev.player.stats.totalGoldEarned + totalGold },
          },
        }));
        s.addNotification(`全部出售，获得 +${totalGold}G`, 'success');
      },

      // ── Upgrade building ───────────────────────────────────────────
      upgrade: (buildingId) => {
        const s = get();
        const result = upgradeBuilding(s, buildingId);
        if (!result.success) { s.addNotification(result.reason ?? '升级失败', 'error'); return; }

        // Update warehouse capacity if needed
        const warehouseCapacity = buildingId === 'warehouse'
          ? getWarehouseCapacity(result.newBuilding!.level)
          : s.farm.inventory.capacity;

        set(prev => ({
          farm: {
            ...prev.farm,
            buildings: prev.farm.buildings.map(b => b.id === buildingId ? result.newBuilding! : b),
            inventory: { ...prev.farm.inventory, items: result.newItems!, capacity: warehouseCapacity },
          },
          player: { ...prev.player, gold: result.newGold! },
        }));
        s.addNotification('建筑升级成功！', 'success');
      },

      // ── Processing ─────────────────────────────────────────────────
      startJob: (buildingId, recipeId, qty) => {
        const s = get();
        const result = startProcessingJob(s, buildingId, recipeId, qty, Date.now());
        if (!result.success) { s.addNotification(result.reason ?? '加工失败', 'error'); return; }

        set(prev => ({
          farm: {
            ...prev.farm,
            buildings: prev.farm.buildings.map(b => b.id === buildingId ? result.newBuilding! : b),
            inventory: { ...prev.farm.inventory, items: result.newItems! },
          },
        }));
        s.addNotification('加工任务已启动', 'success');
      },

      collectJobs: (buildingId) => {
        const s = get();
        const result = collectFinishedJobs(s, buildingId, Date.now());
        if (result.collected.length === 0) { s.addNotification('没有完成的加工任务', 'info'); return; }

        set(prev => ({
          farm: {
            ...prev.farm,
            buildings: prev.farm.buildings.map(b => b.id === buildingId ? result.newBuilding : b),
            inventory: { ...prev.farm.inventory, items: result.newItems },
          },
        }));
        s.addNotification(`收取 ${result.collected.length} 个加工产品`, 'success');
      },

      // ── Orders ─────────────────────────────────────────────────────
      refreshOrders: () => {
        const s = get();
        const nowMs = Date.now();
        const orders = generateDailyOrders(s, nowMs);
        set(prev => ({
          farm: { ...prev.farm, activeOrders: orders, lastOrderRefreshAt: nowMs },
        }));
      },

      submitOrder: (orderId) => {
        const s = get();
        const result = completeOrder(s, orderId);
        if (!result.success) { s.addNotification(result.reason ?? '交付失败', 'error'); return; }

        // Add prestige and check level up
        const newPrestige = s.player.prestige + result.prestigeEarned;
        const tempState: typeof s = {
          ...s,
          player: { ...s.player, prestige: newPrestige },
          farm: { ...s.farm, inventory: { ...s.farm.inventory, items: result.newItems }, activeOrders: s.farm.activeOrders.map(o => o.orderId === orderId ? { ...o, completed: true } : o) },
        };
        const levelUpResult = tryLevelUp(tempState);

        set(prev => ({
          farm: {
            ...prev.farm,
            inventory: { ...prev.farm.inventory, items: result.newItems },
            activeOrders: prev.farm.activeOrders.map(o => o.orderId === orderId ? { ...o, completed: true } : o),
            completedOrderIds: [...prev.farm.completedOrderIds, orderId],
          },
          player: {
            ...prev.player,
            gold: prev.player.gold + result.goldEarned,
            prestige: levelUpResult.newPrestige,
            level: levelUpResult.newLevel,
            prestigeToNextLevel: prestigeRequired(levelUpResult.newLevel),
            dailyPrestigeEarned: prev.player.dailyPrestigeEarned + result.prestigeEarned,
            stats: {
              ...prev.player.stats,
              totalOrdersCompleted: prev.player.stats.totalOrdersCompleted + 1,
              totalPrestigeEarned: prev.player.stats.totalPrestigeEarned + result.prestigeEarned,
              totalGoldEarned: prev.player.stats.totalGoldEarned + result.goldEarned,
            },
          },
        }));

        // Update plots if new ones unlocked
        if (levelUpResult.levelsGained > 0) {
          set(prev => ({
            farm: { ...prev.farm, plots: levelUpResult.newPlots },
          }));
          s.addNotification(`升级！Lv${levelUpResult.newLevel} 🎉`, 'success');
        }

        s.addNotification(`订单完成！+${result.goldEarned}G +${result.prestigeEarned}声望`, 'success');
      },

      // ── Offline gain ───────────────────────────────────────────────
      claimOfflineGain: () => {
        const s = get();
        const nowMs = Date.now();
        if (nowMs - s.lastSaveAt < 60_000) return; // less than 1 min, skip

        const report = calculateOfflineGain(s, nowMs);
        if (report.goldEarned === 0 && Object.keys(report.itemsEarned).length === 0) return;

        // Apply items to inventory
        let items = { ...s.farm.inventory.items };
        for (const [itemId, qty] of Object.entries(report.itemsEarned)) {
          const { newItems } = addToInventoryHelper(items, s.farm.inventory.capacity, itemId, qty);
          items = newItems;
        }

        set(prev => ({
          farm: { ...prev.farm, inventory: { ...prev.farm.inventory, items } },
          player: {
            ...prev.player,
            gold: prev.player.gold + report.goldEarned,
            stats: { ...prev.player.stats, totalGoldEarned: prev.player.stats.totalGoldEarned + report.goldEarned },
          },
          offlineReport: report,
          showOfflineModal: true,
          lastSaveAt: nowMs,
        }));
      },

      // ── Tick (called every second) ─────────────────────────────────
      tick1s: () => {
        const s = get();
        const nowMs = Date.now();
        const today = new Date().toISOString().slice(0, 10);

        // Reset daily prestige cap
        const dailyPrestigeEarned = s.player.lastDailyPrestigeReset !== today ? 0 : s.player.dailyPrestigeEarned;
        const lastDailyPrestigeReset = today;

        // Auto-refresh orders if never done or if day has changed
        const shouldRefreshOrders =
          s.farm.activeOrders.length === 0 ||
          s.farm.activeOrders.every(o => o.completed || o.failed) ||
          (nowMs - s.farm.lastOrderRefreshAt > 24 * 3600_000);

        if (shouldRefreshOrders) {
          get().refreshOrders();
        }

        // Update login streak
        const newStats = updateLoginStreak(s.player.stats);

        set(prev => ({
          tick: prev.tick + 1,
          lastSaveAt: nowMs,
          player: {
            ...prev.player,
            clientTime: nowMs,
            dailyPrestigeEarned,
            lastDailyPrestigeReset,
            stats: newStats,
          },
        }));
      },

      setFarmName: (name) => set(prev => ({ farm: { ...prev.farm, farmName: name } })),
    }),
    {
      name: 'farm-idle-save',
      version: 1,
      // Only persist game state, not UI state
      partialize: (state) => ({
        player: state.player,
        farm: state.farm,
        version: state.version,
        lastSaveAt: state.lastSaveAt,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // On re-hydrate, trigger offline gain calculation
        setTimeout(() => {
          const store = useGameStore.getState();
          store.claimOfflineGain();
        }, 100);
      },
    }
  )
);

// ── Helpers ───────────────────────────────────────────────────────────

function addToInventoryHelper(
  items: Record<string, number>,
  capacity: number,
  itemId: string,
  qty: number
): { newItems: Record<string, number>; actualAdded: number } {
  const currentTotal = Object.values(items).reduce((a, b) => a + b, 0);
  const space = capacity - currentTotal;
  const actualAdded = Math.min(qty, Math.max(0, space));
  if (actualAdded === 0) return { newItems: items, actualAdded: 0 };
  return { newItems: { ...items, [itemId]: (items[itemId] ?? 0) + actualAdded }, actualAdded };
}

function getWarehouseCapacity(level: number): number {
  const caps: Record<number, number> = { 1: 50, 2: 120, 3: 300, 4: 800, 5: 2500 };
  return caps[level] ?? 50;
}
