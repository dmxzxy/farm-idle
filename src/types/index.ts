// ─────────────────────────────────────────────
//  Core enumerations
// ─────────────────────────────────────────────

export type CropTier = 'basic' | 'advanced' | 'rare' | 'legendary';
export type QualityLevel = 'normal' | 'star' | 'legendary';
export type BuildingCategory = 'production' | 'processing' | 'efficiency' | 'functional';
export type OrderSource = 'local' | 'server' | 'cooperative';
export type GameEventType =
  | 'harvest'
  | 'order_complete'
  | 'level_up'
  | 'building_upgrade'
  | 'crop_planted'
  | 'offline_claim';

// ─────────────────────────────────────────────
//  Crop definitions (static config)
// ─────────────────────────────────────────────

export interface CropConfig {
  id: string;
  name: string;
  emoji: string;
  growthTimeMin: number;   // minutes
  tier: CropTier;
  unlockLevel: number;
  basePrice: number;       // gold
}

// ─────────────────────────────────────────────
//  Processing recipe definitions
// ─────────────────────────────────────────────

export interface RecipeConfig {
  id: string;
  name: string;
  emoji: string;
  inputs: { itemId: string; qty: number }[];
  outputItemId: string;
  outputQty: number;
  processingTimeMin: number;
  buildingId: string;
  unlockLevel: number;
}

// ─────────────────────────────────────────────
//  Building definitions (static config)
// ─────────────────────────────────────────────

export interface BuildingLevelConfig {
  level: number;
  capacity: number;           // storage capacity or queue slots
  speedMultiplier: number;    // processing speed multiplier
  productionBonus: number;    // global production bonus (0-1)
  offlineBonus: number;       // offline efficiency bonus (0-1)
  starCropChanceBonus: number; // additional star crop probability
  upgradeCostGold: number;
  upgradeCostItems: { itemId: string; qty: number }[];
  unlockLevel: number;
  description: string;
  newFeature?: string;
}

export interface BuildingConfig {
  id: string;
  name: string;
  emoji: string;
  category: BuildingCategory;
  maxLevel: number;
  levels: BuildingLevelConfig[];
}

// ─────────────────────────────────────────────
//  Runtime game state
// ─────────────────────────────────────────────

export interface PlotState {
  id: number;
  cropId: string | null;
  plantedAt: number | null;    // unix ms
  fertilized: boolean;
  fertilizerId: string | null;
  quality: QualityLevel;
  unlocked: boolean;
}

export interface BuildingState {
  id: string;
  level: number;              // 0 = not built, 1+ = built
  processingQueue: ProcessingJob[];
}

export interface ProcessingJob {
  jobId: string;
  recipeId: string;
  startedAt: number;          // unix ms
  finishesAt: number;         // unix ms
  qty: number;
}

export interface InventoryItem {
  itemId: string;
  qty: number;
}

export interface InventoryState {
  items: Record<string, number>;  // itemId → qty
  capacity: number;
}

export interface OrderState {
  orderId: string;
  source: OrderSource;
  tier: 'normal' | 'elite' | 'super' | 'urgent';
  title: string;
  requirements: { itemId: string; qty: number }[];
  rewardGold: number;
  rewardPrestige: number;
  rewardItems: { itemId: string; qty: number }[];
  createdAt: number;
  deadline: number;
  completed: boolean;
  failed: boolean;
  participants: string[];
}

export interface PlayerStats {
  totalHarvests: number;
  totalGoldEarned: number;
  totalOrdersCompleted: number;
  totalPrestigeEarned: number;
  consecutiveLoginDays: number;
  lastLoginDate: string;         // 'YYYY-MM-DD'
  firstLoginDate: string;
  totalDaysPlayed: number;
  rebirthCount: number;
  starCropsHarvested: number;
}

export interface RebirthBonus {
  productionMultiplier: number;  // e.g. 0.15 per rebirth
  offlineEfficiencyBonus: number;
  orderPrestigeBonus: number;
  unlockedCrops: string[];       // rebirth-exclusive crops
}

export interface FarmState {
  farmId: string;
  ownerId: string;
  coOwners: string[];
  farmName: string;
  plots: PlotState[];
  buildings: BuildingState[];
  inventory: InventoryState;
  visitorEnabled: boolean;
  lastSnapshotAt: number;
  snapshotVersion: number;
  activeOrders: OrderState[];
  completedOrderIds: string[];
  lastOrderRefreshAt: number;
}

export interface PlayerProfile {
  playerId: string;
  displayName: string;
  level: number;
  prestige: number;             // current prestige points
  prestigeToNextLevel: number;
  gold: number;
  gems: number;                 // 农庄宝石
  farmIds: string[];
  friends: string[];            // reserved for multiplayer
  guildId: string | null;
  clientTime: number;
  serverTime: number | null;
  stats: PlayerStats;
  rebirthBonus: RebirthBonus;
  tutorialStep: number;        // 0 = not started, -1 = completed
  dailyPrestigeEarned: number;
  lastDailyPrestigeReset: string; // 'YYYY-MM-DD'
}

export interface GameEvent {
  eventId: string;
  type: GameEventType;
  actorId: string;
  payload: unknown;
  timestamp: number;
}

export interface GameState {
  player: PlayerProfile;
  farm: FarmState;
  version: number;
  lastSaveAt: number;
}

// ─────────────────────────────────────────────
//  UI state (not persisted)
// ─────────────────────────────────────────────

export type ActiveView = 'farm' | 'inventory' | 'buildings' | 'orders' | 'stats';

export interface OfflineReport {
  duration: number;            // minutes
  efficiency: number;          // 0-1
  goldEarned: number;
  itemsEarned: Record<string, number>;
  hadMiracleHarvest: boolean;
  miracleMultiplier: number;
}

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  timestamp: number;
  duration?: number;
}
