// ─────────────────────────────────────────────
//  All numerical balance parameters
//  Centralised here for easy tweaking
// ─────────────────────────────────────────────

// Tier multipliers for base price calculation
export const TIER_MULTIPLIER = {
  basic:     1.0,
  advanced:  2.5,
  rare:      6.0,
  legendary: 15.0,
} as const;

// Star (quality) crop multipliers
export const QUALITY_MULTIPLIER = {
  normal:    1.0,
  star:      3.0,
  legendary: 8.0,
} as const;

// Base probability for star crop on harvest
export const BASE_STAR_CROP_CHANCE = 0.08;  // 8%

// ── Offline efficiency curve (Sigmoid) ────────────────────────────────
// OfflineEfficiency(t) = 0.5 × Sigmoid(k × (T_half - t)) × 2
// Clamped to [MIN_OFFLINE_EFFICIENCY, 1.0]
export const OFFLINE_HALF_TIME_MIN  = 480;    // 8 hours → 50% efficiency
export const OFFLINE_DECAY_RATE     = 0.005;  // k parameter
export const MIN_OFFLINE_EFFICIENCY = 0.15;   // 15% floor
export const MAX_OFFLINE_EFFICIENCY = 0.95;   // 95% at t≈0

// Probability of bonus harvest events during offline period
export const OFFLINE_MIRACLE_CHANCE         = 0.05;  // 5% → ×1.5
export const OFFLINE_LEGENDARY_MIRACLE_CHANCE = 0.01; // 1% → ×3.0
export const OFFLINE_MIRACLE_MULTIPLIER     = 1.5;
export const OFFLINE_LEGENDARY_MULTIPLIER   = 3.0;

// Storage capacity per effective hour of offline time
// MaxOfflineHours = capacity / STORAGE_PER_OFFLINE_HOUR
export const STORAGE_PER_OFFLINE_HOUR = 50;  // every 50 slots = 1h
export const MAX_EFFECTIVE_OFFLINE_HOURS = 24; // hard cap 24h

// ── Prestige / levelling ─────────────────────────────────────────────
// Prestige required to go from level n to n+1:
//   prestige(n) = PRESTIGE_BASE × n^PRESTIGE_EXP + PRESTIGE_LINEAR × n
export const PRESTIGE_BASE   = 100;
export const PRESTIGE_EXP    = 1.8;
export const PRESTIGE_LINEAR = 50;

// Daily prestige cap (to prevent binge sessions breaking the economy)
export const DAILY_PRESTIGE_CAP = 1000;

// Order prestige reward multiplier (applied to base prestige reward)
export const ORDER_PRESTIGE_MULTIPLIER = 1.0;

// ── Plot unlock schedule ─────────────────────────────────────────────
// Map: playerLevel → total unlocked plots
export const PLOTS_AT_LEVEL: Record<number, number> = {
  1:  12,   // 3×4
  5:  16,   // +4 (milestone Lv5 → 4×4 effectively 3×4 first then 4×4)
  10: 20,   // 4×5
  15: 24,   // 4×6
  20: 30,   // 5×6
  25: 35,
  30: 42,   // 6×7
  38: 48,
  40: 54,
  50: 64,   // 8×8
  60: 72,
  70: 100,  // 10×10
};

// ── Production speed bonuses ─────────────────────────────────────────
// Fertilizer type → growth speed multiplier (additive to base 1)
export const FERTILIZER_SPEED = {
  normal_fertilizer: 0.50,   // +50%
  super_fertilizer:  1.00,   // +100%
  magic_fertilizer:  2.00,   // +200%
} as const;

// Global production bonus from buildings is stored in BuildingConfig

// ── Witherring ────────────────────────────────────────────────────────
// Crops wither after this multiple of their growth time (if farmhouse Lv0)
export const WITHER_MULTIPLIER_NO_FARMHOUSE = 2.0;
// With farmhouse Lv1 = 2x, Lv2 = 4x, Lv5 = never wither

// ── Economy ──────────────────────────────────────────────────────────
export const ORDER_GOLD_MULTIPLIER    = 1.2;  // normal orders pay ×1.2 market value
export const ORDER_ELITE_MULTIPLIER   = 1.5;
export const ORDER_URGENT_MULTIPLIER  = 2.5;
export const DAILY_PRESTIGE_CEILING   = 1000;

// Rebirth bonuses (per rebirth, permanent)
export const REBIRTH_PRODUCTION_BONUS      = 0.15;  // +15% per rebirth
export const REBIRTH_OFFLINE_BONUS         = 0.05;  // +5% per rebirth
export const REBIRTH_ORDER_PRESTIGE_BONUS  = 0.10;  // +10% per rebirth
export const MAX_REBIRTH_MULTIPLIER        = 10;    // max 10 rebirths with stat bonus

// ── Tick rate ─────────────────────────────────────────────────────────
// How often (ms) the game loop ticks to update growth/production
export const GAME_TICK_MS = 1000;   // 1 second
// How often (ms) the game auto-saves to localStorage
export const AUTO_SAVE_MS = 30_000; // 30 seconds
