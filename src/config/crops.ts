import type { CropConfig } from '../types';

// Tier multipliers: basic=1.0, advanced=2.5, rare=6.0, legendary=15.0
// BasePrice = growthTimeMin × tierMultiplier (as per design doc)

export const CROPS: CropConfig[] = [
  // ── Basic crops (GPM = 1.0 G/min) ──────────────────────────────────
  { id: 'wheat',     name: '小麦',   emoji: '🌾', growthTimeMin: 2,    tier: 'basic',    unlockLevel: 1,  basePrice: 2 },
  { id: 'carrot',    name: '胡萝卜', emoji: '🥕', growthTimeMin: 5,    tier: 'basic',    unlockLevel: 1,  basePrice: 5 },
  { id: 'tomato',    name: '番茄',   emoji: '🍅', growthTimeMin: 15,   tier: 'basic',    unlockLevel: 2,  basePrice: 15 },
  { id: 'potato',    name: '土豆',   emoji: '🥔', growthTimeMin: 10,   tier: 'basic',    unlockLevel: 3,  basePrice: 10 },
  { id: 'onion',     name: '洋葱',   emoji: '🧅', growthTimeMin: 20,   tier: 'basic',    unlockLevel: 4,  basePrice: 20 },
  { id: 'corn',      name: '玉米',   emoji: '🌽', growthTimeMin: 30,   tier: 'basic',    unlockLevel: 5,  basePrice: 30 },
  { id: 'pumpkin',   name: '南瓜',   emoji: '🎃', growthTimeMin: 45,   tier: 'basic',    unlockLevel: 7,  basePrice: 45 },
  { id: 'garlic',    name: '大蒜',   emoji: '🧄', growthTimeMin: 25,   tier: 'basic',    unlockLevel: 8,  basePrice: 25 },
  { id: 'lettuce',   name: '生菜',   emoji: '🥬', growthTimeMin: 8,    tier: 'basic',    unlockLevel: 9,  basePrice: 8 },
  { id: 'chili',     name: '辣椒',   emoji: '🌶️', growthTimeMin: 35,   tier: 'basic',    unlockLevel: 10, basePrice: 35 },

  // ── Advanced crops (GPM = 2.5 G/min) ──────────────────────────────
  { id: 'strawberry',name: '草莓',   emoji: '🍓', growthTimeMin: 60,   tier: 'advanced', unlockLevel: 12, basePrice: 150 },
  { id: 'blueberry', name: '蓝莓',   emoji: '🫐', growthTimeMin: 90,   tier: 'advanced', unlockLevel: 15, basePrice: 225 },
  { id: 'watermelon',name: '西瓜',   emoji: '🍉', growthTimeMin: 120,  tier: 'advanced', unlockLevel: 18, basePrice: 300 },
  { id: 'grape',     name: '葡萄',   emoji: '🍇', growthTimeMin: 180,  tier: 'advanced', unlockLevel: 20, basePrice: 450 },
  { id: 'apple',     name: '苹果',   emoji: '🍎', growthTimeMin: 240,  tier: 'advanced', unlockLevel: 22, basePrice: 600 },
  { id: 'peach',     name: '桃子',   emoji: '🍑', growthTimeMin: 300,  tier: 'advanced', unlockLevel: 25, basePrice: 750 },
  { id: 'coffee',    name: '咖啡豆', emoji: '☕', growthTimeMin: 360,  tier: 'advanced', unlockLevel: 28, basePrice: 900 },
  { id: 'cacao',     name: '可可豆', emoji: '🍫', growthTimeMin: 480,  tier: 'advanced', unlockLevel: 30, basePrice: 1200 },
  { id: 'sugarcane', name: '甘蔗',   emoji: '🎋', growthTimeMin: 200,  tier: 'advanced', unlockLevel: 24, basePrice: 500 },
  { id: 'cotton',    name: '棉花',   emoji: '🌸', growthTimeMin: 270,  tier: 'advanced', unlockLevel: 26, basePrice: 675 },

  // ── Rare crops (GPM = 6.0 G/min) ──────────────────────────────────
  { id: 'goldflower',name: '金莲花', emoji: '🌼', growthTimeMin: 600,  tier: 'rare',     unlockLevel: 35, basePrice: 3600 },
  { id: 'truffle',   name: '松露',   emoji: '🍄', growthTimeMin: 720,  tier: 'rare',     unlockLevel: 40, basePrice: 4320 },
  { id: 'agave',     name: '龙舌兰', emoji: '🌵', growthTimeMin: 480,  tier: 'rare',     unlockLevel: 38, basePrice: 2880 },
  { id: 'cactusfig', name: '仙人掌果',emoji:'🌺', growthTimeMin: 540,  tier: 'rare',     unlockLevel: 42, basePrice: 3240 },
  { id: 'magicshroom',name:'魔法菇', emoji: '🍄', growthTimeMin: 360,  tier: 'rare',     unlockLevel: 45, basePrice: 2160 },
  { id: 'starberry', name: '星光浆果',emoji:'⭐', growthTimeMin: 1440, tier: 'rare',     unlockLevel: 50, basePrice: 8640 },

  // ── Legendary crops (GPM = 15.0 G/min) ────────────────────────────
  { id: 'phoenix',   name: '凤凰花', emoji: '🔥', growthTimeMin: 2880, tier: 'legendary',unlockLevel: 60, basePrice: 43200 },
  { id: 'dragoneye', name: '龙眼果', emoji: '🐉', growthTimeMin: 1440, tier: 'legendary',unlockLevel: 65, basePrice: 21600 },
  { id: 'moonorchid',name: '月光兰', emoji: '🌙', growthTimeMin: 4320, tier: 'legendary',unlockLevel: 75, basePrice: 64800 },
  { id: 'genesis',   name: '创世种子',emoji:'🌌', growthTimeMin: 10080,tier: 'legendary',unlockLevel: 90, basePrice: 302400 },
];

export const CROP_MAP = new Map<string, CropConfig>(CROPS.map(c => [c.id, c]));

// Processed / manufactured items (not crops, but tradeable)
export interface ItemConfig {
  id: string;
  name: string;
  emoji: string;
  basePrice: number;
  isCrop: boolean;
}

export const ITEMS: ItemConfig[] = [
  // raw crops are also items
  ...CROPS.map(c => ({ id: c.id, name: c.name, emoji: c.emoji, basePrice: c.basePrice, isCrop: true })),
  // processed goods
  { id: 'flour',          name: '面粉',   emoji: '🌾', basePrice: 6,     isCrop: false },
  { id: 'bread',          name: '面包',   emoji: '🍞', basePrice: 30,    isCrop: false },
  { id: 'cake',           name: '蛋糕',   emoji: '🎂', basePrice: 70,    isCrop: false },
  { id: 'strawberry_pie', name: '草莓派', emoji: '🥧', basePrice: 220,   isCrop: false },
  { id: 'choc_cake',      name: '巧克力蛋糕',emoji:'🍰',basePrice: 500,  isCrop: false },
  { id: 'egg',            name: '鸡蛋',   emoji: '🥚', basePrice: 10,    isCrop: false },
  { id: 'milk',           name: '牛奶',   emoji: '🥛', basePrice: 8,     isCrop: false },
  { id: 'cheese',         name: '奶酪',   emoji: '🧀', basePrice: 18,    isCrop: false },
  { id: 'butter',         name: '黄油',   emoji: '🧈', basePrice: 16,    isCrop: false },
  { id: 'pizza',          name: '披萨',   emoji: '🍕', basePrice: 100,   isCrop: false },
  { id: 'croissant',      name: '牛角包', emoji: '🥐', basePrice: 60,    isCrop: false },
  { id: 'jam',            name: '草莓果酱',emoji:'🫙', basePrice: 300,   isCrop: false },
  { id: 'wine',           name: '葡萄酒', emoji: '🍷', basePrice: 1800,  isCrop: false },
  { id: 'coffee_drink',   name: '咖啡',   emoji: '☕', basePrice: 2700,  isCrop: false },
  { id: 'latte',          name: '拿铁',   emoji: '🥤', basePrice: 6000,  isCrop: false },
  { id: 'chocolate',      name: '巧克力', emoji: '🍫', basePrice: 6000,  isCrop: false },
  { id: 'truffle_essence',name: '松露精华',emoji:'✨', basePrice: 34560, isCrop: false },
  { id: 'magic_potion',   name: '魔法药剂',emoji:'🧪', basePrice: 21600, isCrop: false },
  { id: 'star_crystal',   name: '星光结晶',emoji:'💎', basePrice: 103680,isCrop: false },
  { id: 'phoenix_essence',name: '凤凰精华',emoji:'🔥', basePrice: 864000,isCrop: false },
  { id: 'sugar',          name: '砂糖',   emoji: '🍬', basePrice: 1250,  isCrop: false },
  { id: 'fabric',         name: '布料',   emoji: '🧵', basePrice: 1687,  isCrop: false },
  { id: 'normal_fertilizer', name: '普通肥料',  emoji: '💊', basePrice: 50,   isCrop: false },
  { id: 'super_fertilizer',  name: '高级肥料',  emoji: '💉', basePrice: 150,  isCrop: false },
  { id: 'magic_fertilizer',  name: '神奇肥料',  emoji: '🌟', basePrice: 500,  isCrop: false },
];

export const ITEM_MAP = new Map<string, ItemConfig>(ITEMS.map(i => [i.id, i]));
