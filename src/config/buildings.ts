import type { BuildingConfig } from '../types';

export const BUILDINGS: BuildingConfig[] = [
  // ── 仓库 ────────────────────────────────────────────────────────────
  {
    id: 'warehouse',
    name: '仓库',
    emoji: '🏪',
    category: 'functional',
    maxLevel: 5,
    levels: [
      {
        level: 1, capacity: 50, speedMultiplier: 1, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 200, upgradeCostItems: [{ itemId: 'wheat', qty: 5 }],
        unlockLevel: 4, description: '容量 50 格', newFeature: '物品分类显示',
      },
      {
        level: 2, capacity: 120, speedMultiplier: 1, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 1500, upgradeCostItems: [{ itemId: 'tomato', qty: 20 }],
        unlockLevel: 10, description: '容量 120 格', newFeature: '快速检索栏',
      },
      {
        level: 3, capacity: 300, speedMultiplier: 1, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 15000, upgradeCostItems: [{ itemId: 'strawberry', qty: 50 }, { itemId: 'blueberry', qty: 5 }],
        unlockLevel: 25, description: '容量 300 格', newFeature: '自动分类 + 满仓预警',
      },
      {
        level: 4, capacity: 800, speedMultiplier: 1, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 200000, upgradeCostItems: [{ itemId: 'starberry', qty: 100 }],
        unlockLevel: 50, description: '容量 800 格', newFeature: '自动出售（设定阈值）',
      },
      {
        level: 5, capacity: 2500, speedMultiplier: 1, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 0, upgradeCostItems: [],
        unlockLevel: 999, description: '容量 2500 格', newFeature: '跨仓库同步',
      },
    ],
  },

  // ── 农舍 ────────────────────────────────────────────────────────────
  {
    id: 'farmhouse',
    name: '农舍',
    emoji: '🏡',
    category: 'efficiency',
    maxLevel: 5,
    levels: [
      {
        level: 1, capacity: 0, speedMultiplier: 1, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 300, upgradeCostItems: [],
        unlockLevel: 3, description: '超时枯萎保护（2倍成熟时间才枯萎）', newFeature: '枯萎保护',
      },
      {
        level: 2, capacity: 0, speedMultiplier: 1, productionBonus: 0.10,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 3000, upgradeCostItems: [{ itemId: 'tomato', qty: 20 }],
        unlockLevel: 12, description: '全场产量 +10%，枯萎保护延至 4倍', newFeature: '产量提升',
      },
      {
        level: 3, capacity: 0, speedMultiplier: 1, productionBonus: 0.25,
        offlineBonus: 0.05, starCropChanceBonus: 0,
        upgradeCostGold: 30000, upgradeCostItems: [{ itemId: 'strawberry', qty: 100 }],
        unlockLevel: 25, description: '全场产量 +25%，离线效率 +5%',
      },
      {
        level: 4, capacity: 0, speedMultiplier: 1, productionBonus: 0.45,
        offlineBonus: 0.10, starCropChanceBonus: 0.01,
        upgradeCostGold: 300000, upgradeCostItems: [{ itemId: 'magicshroom', qty: 20 }],
        unlockLevel: 45, description: '全场产量 +45%，离线 +10%，星级概率 +1%',
      },
      {
        level: 5, capacity: 0, speedMultiplier: 1, productionBonus: 0.70,
        offlineBonus: 0.20, starCropChanceBonus: 0.03,
        upgradeCostGold: 3000000, upgradeCostItems: [],
        unlockLevel: 70, description: '全场产量 +70%，离线 +20%，星级概率 +3%，永不枯萎',
        newFeature: '永不枯萎',
      },
    ],
  },

  // ── 磨坊 ────────────────────────────────────────────────────────────
  {
    id: 'mill',
    name: '磨坊',
    emoji: '⚙️',
    category: 'processing',
    maxLevel: 5,
    levels: [
      {
        level: 1, capacity: 5, speedMultiplier: 1, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 500, upgradeCostItems: [{ itemId: 'wheat', qty: 50 }],
        unlockLevel: 5, description: '小麦→面粉，10批/h', newFeature: '小麦→面粉',
      },
      {
        level: 2, capacity: 10, speedMultiplier: 1.5, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 5000, upgradeCostItems: [{ itemId: 'flour', qty: 200 }],
        unlockLevel: 15, description: '+玉米粉、南瓜泥，20批/h',
      },
      {
        level: 3, capacity: 20, speedMultiplier: 2, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 50000, upgradeCostItems: [{ itemId: 'flour', qty: 1000 }],
        unlockLevel: 30, description: '+混合粉配方，40批/h',
      },
      {
        level: 4, capacity: 40, speedMultiplier: 3, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 500000, upgradeCostItems: [{ itemId: 'flour', qty: 5000 }, { itemId: 'star_crystal', qty: 10 }],
        unlockLevel: 50, description: '+自动配方选择，80批/h',
      },
      {
        level: 5, capacity: 80, speedMultiplier: 4, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 5000000, upgradeCostItems: [],
        unlockLevel: 70, description: '+批量折扣（≥100批-20%原料），160批/h',
      },
    ],
  },

  // ── 烤炉 ────────────────────────────────────────────────────────────
  {
    id: 'oven',
    name: '烤炉',
    emoji: '🔥',
    category: 'processing',
    maxLevel: 5,
    levels: [
      {
        level: 1, capacity: 5, speedMultiplier: 1, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 1200, upgradeCostItems: [{ itemId: 'flour', qty: 30 }],
        unlockLevel: 13, description: '面粉→面包，面粉+鸡蛋→蛋糕',
      },
      {
        level: 2, capacity: 10, speedMultiplier: 1.5, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 8000, upgradeCostItems: [{ itemId: 'bread', qty: 50 }],
        unlockLevel: 20, description: '+牛角包，队列 10，速度 ×1.5',
      },
      {
        level: 3, capacity: 20, speedMultiplier: 2, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 80000, upgradeCostItems: [{ itemId: 'cake', qty: 30 }],
        unlockLevel: 35, description: '速度 ×2，队列 20',
      },
      {
        level: 4, capacity: 40, speedMultiplier: 3, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 500000, upgradeCostItems: [],
        unlockLevel: 50, description: '速度 ×3，队列 40',
      },
      {
        level: 5, capacity: 80, speedMultiplier: 4, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 5000000, upgradeCostItems: [],
        unlockLevel: 70, description: '速度 ×4，队列 80',
      },
    ],
  },

  // ── 鸡舍 ────────────────────────────────────────────────────────────
  {
    id: 'chicken_coop',
    name: '鸡舍',
    emoji: '🐔',
    category: 'production',
    maxLevel: 5,
    levels: [
      {
        level: 1, capacity: 3, speedMultiplier: 1, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 800, upgradeCostItems: [],
        unlockLevel: 9, description: '3只鸡，1蛋/小时/鸡', newFeature: '自动产鸡蛋',
      },
      {
        level: 2, capacity: 6, speedMultiplier: 1.5, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 5000, upgradeCostItems: [{ itemId: 'wheat', qty: 100 }],
        unlockLevel: 18, description: '6只鸡，1.5蛋/小时/鸡',
      },
      {
        level: 3, capacity: 12, speedMultiplier: 2, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 30000, upgradeCostItems: [],
        unlockLevel: 30, description: '12只鸡，2蛋/小时/鸡',
      },
      {
        level: 4, capacity: 20, speedMultiplier: 3, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 200000, upgradeCostItems: [],
        unlockLevel: 45, description: '20只鸡，3蛋/小时/鸡，概率产金蛋',
      },
      {
        level: 5, capacity: 30, speedMultiplier: 5, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 2000000, upgradeCostItems: [],
        unlockLevel: 60, description: '30只鸡，5蛋/小时/鸡',
      },
    ],
  },

  // ── 精品厨房 ────────────────────────────────────────────────────────
  {
    id: 'kitchen',
    name: '精品厨房',
    emoji: '🍳',
    category: 'processing',
    maxLevel: 3,
    levels: [
      {
        level: 1, capacity: 5, speedMultiplier: 1, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 8000, upgradeCostItems: [{ itemId: 'bread', qty: 20 }, { itemId: 'cake', qty: 5 }],
        unlockLevel: 20, description: '草莓派、披萨',
      },
      {
        level: 2, capacity: 10, speedMultiplier: 1.5, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 50000, upgradeCostItems: [],
        unlockLevel: 28, description: '速度 ×1.5，队列 10',
      },
      {
        level: 3, capacity: 20, speedMultiplier: 2, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 300000, upgradeCostItems: [],
        unlockLevel: 40, description: '+巧克力蛋糕，速度 ×2',
      },
    ],
  },

  // ── 果酱机 ──────────────────────────────────────────────────────────
  {
    id: 'jam_machine',
    name: '果酱机',
    emoji: '🫙',
    category: 'processing',
    maxLevel: 3,
    levels: [
      {
        level: 1, capacity: 5, speedMultiplier: 1, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 3000, upgradeCostItems: [{ itemId: 'strawberry', qty: 30 }],
        unlockLevel: 16, description: '草莓→草莓果酱',
      },
      {
        level: 2, capacity: 10, speedMultiplier: 1.5, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 20000, upgradeCostItems: [],
        unlockLevel: 25, description: '速度 ×1.5',
      },
      {
        level: 3, capacity: 20, speedMultiplier: 2, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 150000, upgradeCostItems: [],
        unlockLevel: 38, description: '+糖浆果酱系列',
      },
    ],
  },

  // ── 乳品厂 ──────────────────────────────────────────────────────────
  {
    id: 'dairy',
    name: '乳品厂',
    emoji: '🥛',
    category: 'processing',
    maxLevel: 3,
    levels: [
      {
        level: 1, capacity: 5, speedMultiplier: 1, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 5000, upgradeCostItems: [],
        unlockLevel: 15, description: '牛奶→奶酪/黄油',
      },
      {
        level: 2, capacity: 10, speedMultiplier: 1.5, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 30000, upgradeCostItems: [],
        unlockLevel: 25, description: '速度 ×1.5',
      },
      {
        level: 3, capacity: 20, speedMultiplier: 2, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 200000, upgradeCostItems: [],
        unlockLevel: 40, description: '+奶油系列',
      },
    ],
  },

  // ── 酿造坊 ──────────────────────────────────────────────────────────
  {
    id: 'brewery',
    name: '酿造坊',
    emoji: '🍷',
    category: 'processing',
    maxLevel: 3,
    levels: [
      {
        level: 1, capacity: 3, speedMultiplier: 1, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 10000, upgradeCostItems: [{ itemId: 'grape', qty: 20 }],
        unlockLevel: 20, description: '葡萄→葡萄酒',
      },
      {
        level: 2, capacity: 6, speedMultiplier: 1.5, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 80000, upgradeCostItems: [],
        unlockLevel: 28, description: '速度 ×1.5',
      },
      {
        level: 3, capacity: 12, speedMultiplier: 2, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 500000, upgradeCostItems: [],
        unlockLevel: 40, description: '+陈年系列',
      },
    ],
  },

  // ── 炼金工坊 ────────────────────────────────────────────────────────
  {
    id: 'alchemy',
    name: '炼金工坊',
    emoji: '⚗️',
    category: 'processing',
    maxLevel: 3,
    levels: [
      {
        level: 1, capacity: 3, speedMultiplier: 1, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 50000, upgradeCostItems: [{ itemId: 'truffle', qty: 5 }],
        unlockLevel: 36, description: '松露精华、魔法药剂',
      },
      {
        level: 2, capacity: 6, speedMultiplier: 1.5, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 300000, upgradeCostItems: [],
        unlockLevel: 48, description: '速度 ×1.5',
      },
      {
        level: 3, capacity: 12, speedMultiplier: 2, productionBonus: 0,
        offlineBonus: 0, starCropChanceBonus: 0,
        upgradeCostGold: 2000000, upgradeCostItems: [],
        unlockLevel: 60, description: '+远古配方系列',
      },
    ],
  },
];

export const BUILDING_MAP = new Map<string, BuildingConfig>(BUILDINGS.map(b => [b.id, b]));

// Initial building states (all at level 0 = not built yet, except warehouse starts at level 1)
export const INITIAL_BUILDING_LEVELS: Record<string, number> = {
  warehouse: 1,
  farmhouse: 0,
  mill: 0,
  oven: 0,
  chicken_coop: 0,
  kitchen: 0,
  jam_machine: 0,
  dairy: 0,
  brewery: 0,
  alchemy: 0,
};
