import React, { createContext, useContext, useState, useEffect } from 'react';

const GameContext = createContext(null);

export const TECHNOLOGIES = {
  fire: { id: 'fire', name: 'Fire Making', icon: '🔥', requires: [], description: 'Create fire to cook and stay warm' },
  rope: { id: 'rope', name: 'Rope Crafting', icon: '🪢', requires: ['fire'], description: 'Twist plant fibers into strong ropes' },
  trap: { id: 'trap', name: 'Trap Making', icon: '🪤', requires: ['rope'], description: 'Build traps to catch small animals' },
  smallHunting: { id: 'smallHunting', name: 'Small Game Hunting', icon: '🐇', requires: ['trap'], description: 'Hunt rabbits and birds' },
  stoneAxe: { id: 'stoneAxe', name: 'Stone Axe', icon: '🪓', requires: ['rope'], description: 'Craft axes for chopping and hunting' },
  stoneKnife: { id: 'stoneKnife', name: 'Stone Knife', icon: '🔪', requires: ['stoneAxe'], description: 'Sharp blades for butchering' },
  bigHunting: { id: 'bigHunting', name: 'Deer Hunting', icon: '🦌', requires: ['stoneAxe', 'smallHunting'], description: 'Hunt large game like deer', yuraNote: 'クルンが喜ぶよ！' },
  pottery: { id: 'pottery', name: 'Pottery', icon: '🏺', requires: ['fire'], description: 'Create clay vessels for cooking' },
  boiling: { id: 'boiling', name: 'Boiling', icon: '♨️', requires: ['pottery'], description: 'Cook soups and stews' },
  boneBroth: { id: 'boneBroth', name: 'Bone Broth', icon: '🍲', requires: ['boiling', 'stoneKnife'], description: 'Extract nutrients from bones', yuraNote: '骨を使うんだよ' },
  preservation: { id: 'preservation', name: 'Preservation', icon: '🧂', requires: ['fire'], description: 'Smoke and dry meat for storage', yuraNote: 'お肉が長く持つよ' },
  fermentation: { id: 'fermentation', name: 'Fermentation', icon: '🫙', requires: ['pottery', 'preservation'], description: 'Ferment foods for unique flavors' }
};

export const DEER_PARTS = {
  loin: { id: 'loin', name: 'Loin', quality: 'premium', description: 'Tender back meat, best for roasting' },
  shoulder: { id: 'shoulder', name: 'Shoulder', quality: 'good', description: 'Flavorful meat for stews' },
  leg: { id: 'leg', name: 'Leg', quality: 'good', description: 'Lean meat, great for skewers' },
  ribs: { id: 'ribs', name: 'Ribs', quality: 'good', description: 'Perfect for slow cooking' },
  neck: { id: 'neck', name: 'Neck', quality: 'standard', description: 'Rich in connective tissue' },
  bones: { id: 'bones', name: 'Bones', quality: 'crafting', description: 'For broth and tools' },
  liver: { id: 'liver', name: 'Liver', quality: 'organ', description: 'Nutrient-rich delicacy' },
  heart: { id: 'heart', name: 'Heart', quality: 'organ', description: 'Prized tender organ' },
  skin: { id: 'skin', name: 'Hide', quality: 'crafting', description: 'For leather and clothing' },
  sinew: { id: 'sinew', name: 'Sinew', quality: 'crafting', description: 'Strong natural cord' },
  fat: { id: 'fat', name: 'Fat', quality: 'cooking', description: 'For cooking and preservation' },
  antlers: { id: 'antlers', name: 'Antlers', quality: 'crafting', description: 'For tools and decoration' }
};

// RECIPES - Using unified ingredient keys
export const RECIPES = {
  roastedMeat: { 
    id: 'roastedMeat', 
    name: '丸焼き', 
    nameEN: 'Whole Roast',
    icon: '🍖', 
    requires: ['fire'], 
    ingredients: { meat_shoulder: 1 }, 
    satisfaction: 15, 
    price: 8,
    imageUrl: null,
    description: '肉を丸ごと火で焼いた料理'
  },
  skewer: { 
    id: 'skewer', 
    name: '串焼き', 
    nameEN: 'Meat Skewer',
    icon: '🍢', 
    requires: ['fire', 'stoneKnife'], 
    ingredients: { meat_thigh: 1, berries: 1 }, 
    satisfaction: 20, 
    price: 12,
    imageUrl: null,
    description: '肉と木の実を串に刺して焼いた料理'
  },
  stew: { 
    id: 'stew', 
    name: '煮込み料理', 
    nameEN: 'Jomon Stew',
    icon: '🥘', 
    requires: ['boiling'], 
    ingredients: { meat_rib: 1, mushrooms: 2, sansai: 1 }, 
    satisfaction: 30, 
    price: 18,
    imageUrl: null,
    potteryLevel: 2,
    description: '土器で煮込んだ栄養たっぷりの料理'
  },
  boneBrothSoup: { 
    id: 'boneBrothSoup', 
    name: '骨スープ', 
    nameEN: 'Bone Broth',
    icon: '🍲', 
    requires: ['boneBroth'], 
    ingredients: { bones: 3, herbs: 1 }, 
    satisfaction: 35, 
    price: 22,
    imageUrl: null,
    potteryLevel: 2,
    yuraHint: 'bones',
    description: '骨からとった栄養豊富なスープ'
  },
  offal: { 
    id: 'offal', 
    name: '内臓焼き', 
    nameEN: 'Grilled Offal',
    icon: '🫀', 
    requires: ['fire', 'stoneKnife'], 
    ingredients: { meat_offal: 1 }, 
    satisfaction: 25, 
    price: 15,
    imageUrl: null,
    description: '内臓を焼いた栄養価の高い料理'
  },
  driedMeat: { 
    id: 'driedMeat', 
    name: '干し肉', 
    nameEN: 'Dried Meat',
    icon: '🥩', 
    requires: ['preservation'], 
    ingredients: { meat_loin: 1 }, 
    satisfaction: 28, 
    price: 20,
    imageUrl: null,
    yuraHint: 'deerMeat',
    description: '乾燥させて保存できる肉'
  },
  preservedMeat: { 
    id: 'preservedMeat', 
    name: '塩漬け肉', 
    nameEN: 'Preserved Meat',
    icon: '🧂', 
    requires: ['preservation'], 
    ingredients: { meat_shoulder: 1, herbs: 2 }, 
    satisfaction: 32, 
    price: 24,
    imageUrl: null,
    description: '薬草で保存した肉'
  },
  sausage: { 
    id: 'sausage', 
    name: '腸詰め', 
    nameEN: 'Primitive Sausage',
    icon: '🌭', 
    requires: ['fire'], 
    ingredients: { meat_offal: 1, fat: 2, herbs: 1 }, 
    satisfaction: 38, 
    price: 28,
    imageUrl: null,
    potteryLevel: 3,
    description: '内臓と脂を使った保存食'
  },
  fermentedDish: { 
    id: 'fermentedDish', 
    name: '発酵料理', 
    nameEN: 'Fermented Delicacy',
    icon: '🫕', 
    requires: ['fermentation'], 
    ingredients: { acorns: 3, herbs: 2 }, 
    satisfaction: 40, 
    price: 30,
    imageUrl: null,
    potteryLevel: 4,
    description: 'どんぐりを発酵させた特別な料理'
  }
};

export const SEASONS = {
  spring: { 
    name: '春', 
    icon: '🌸', 
    label: '春（山菜の季節）',
    hint: '若い山菜や草が多く見つかる季節だ。',
    bonus: 'vegetables', 
    flavorNote: 'Fresh, tender flavors' 
  },
  summer: { 
    name: '夏', 
    icon: '☀️', 
    label: '夏（木の実と果実の季節）',
    hint: '木の実や果実が実り始めている。',
    bonus: 'hunting', 
    flavorNote: 'Rich, full-bodied taste' 
  },
  autumn: { 
    name: '秋', 
    icon: '🍂', 
    label: '秋（どんぐりとキノコの季節）',
    hint: 'どんぐりとキノコが豊富な季節だ。',
    bonus: 'mushrooms', 
    flavorNote: 'Deep, earthy notes' 
  },
  winter: { 
    name: '冬', 
    icon: '❄️', 
    label: '冬（食料の少ない季節）',
    hint: '森の食料は少なく、貴重だ。',
    bonus: 'fat', 
    flavorNote: 'Fatty, warming dishes' 
  }
};

// UNIFIED INGREDIENT SYSTEM - All keys must match across forest, butchering, and recipes
export const INGREDIENTS = {
  // Forest plants
  sansai: { nameJP: "山菜", icon: "🌿", category: "plant" },
  berries: { nameJP: "木の実", icon: "🫐", category: "plant" },
  mushrooms: { nameJP: "キノコ", icon: "🍄", category: "plant" },
  herbs: { nameJP: "薬草・香草", icon: "🌾", category: "plant" },
  acorns: { nameJP: "どんぐり", icon: "🌰", category: "plant" },
  
  // Meat parts
  meat_shoulder: { nameJP: "肩肉", icon: "🥩", category: "meat" },
  meat_thigh: { nameJP: "モモ肉", icon: "🍖", category: "meat" },
  meat_rib: { nameJP: "アバラ肉", icon: "🥩", category: "meat" },
  meat_loin: { nameJP: "ロース", icon: "🥩", category: "meat" },
  meat_offal: { nameJP: "内臓", icon: "🫀", category: "meat" },
  bones: { nameJP: "骨", icon: "🦴", category: "material" },
  fat: { nameJP: "脂", icon: "🧈", category: "material" }
};

export const PLANT_CATALOG = {
  acorns: {
    name: "どんぐり",
    icon: "🌰",
    season: ["autumn"],
    canEatRaw: false,
    baseRecovery: 0,
    imageUrl: null
  },
  mushrooms: {
    name: "キノコ",
    icon: "🍄",
    season: ["autumn", "spring", "winter"],
    canEatRaw: true,
    baseRecovery: 10,
    imageUrl: null
  },
  sansai: {
    name: "山菜",
    icon: "🌿",
    season: ["spring"],
    canEatRaw: true,
    baseRecovery: 8,
    imageUrl: null
  },
  berries: {
    name: "木の実",
    icon: "🫐",
    season: ["summer", "autumn"],
    canEatRaw: true,
    baseRecovery: 8,
    imageUrl: null
  },
  herbs: {
    name: "草・薬草",
    icon: "🌾",
    season: ["spring", "summer", "autumn"],
    canEatRaw: false,
    baseRecovery: 2,
    imageUrl: null
  }
};

const DEFAULT_INVENTORY = {
  // Tools
  rope: 0,
  trap: 0,
  stoneKnife: 0,
  stoneAxe: 0,
  pottery: 0,
  
  // Raw materials
  wood: 0,
  stone: 0,
  plantFiber: 0,
  clay: 0,
  
  // Raw food from forest - UNIFIED KEYS
  acorns: 0,
  mushrooms: 0,
  sansai: 0,
  berries: 0,
  herbs: 0,
  
  // Meat parts - UNIFIED KEYS
  meat_shoulder: 0,
  meat_thigh: 0,
  meat_rib: 0,
  meat_loin: 0,
  meat_offal: 0,
  
  // Materials from animals
  bones: 0,
  skin: 0,
  sinew: 0,
  fat: 0,
  antlers: 0,
  
  // Cooked food
  roastedMeat: 0,
  skewer: 0,
  stew: 0,
  boneBrothSoup: 0,
  offal: 0,
  driedMeat: 0,
  preservedMeat: 0,
  sausage: 0,
  fermentedDish: 0
};

export function GameProvider({ children }) {
  const [gameState, setGameState] = useState({
    day: 1,
    season: 'spring',
    money: 0,
    reputation: 0,
    trapLevel: 0,
    huntingSkill: 0,
    forestVisits: 0,
    trapsPlaced: 0,
    animalsButchered: 0,
    toolsCrafted: 0,
    trapWorkerSkill: 0,
    potteryLevel: 0,
    hasButcheringSkill: false,
    currentStamina: 100,
    maxStamina: 100,
    cookingSkill: 0,
    dayCount: 1,
    actionsToday: 0,
    ateToday: false,
    restaurantUnlocked: false,
    trapSkill: 0,
    trackingSkill: 0,
    forestFamiliarity: 0,
    unlockedTechs: [],
    unlockedDeerParts: [],
    unlockedRecipes: [],
    inventory: { ...DEFAULT_INVENTORY },
    workers: [],
    restaurantMenu: [],
    customersServed: 0,
    totalHunts: 0,
    tutorial: { step: 0, completed: false },
    dailyTasks: {
      visitedForest: false,
      gathered: false,
      crafted: false,
      cooked: false,
      ate: false
    },
    isLoaded: false
  });

  useEffect(() => {
    const saved = localStorage.getItem('jomonGameState');
    if (saved) {
      const parsed = JSON.parse(saved);
      setGameState({ ...parsed, inventory: { ...DEFAULT_INVENTORY, ...parsed.inventory }, isLoaded: true });
    } else {
      setGameState(s => ({ ...s, isLoaded: true }));
    }
  }, []);

  useEffect(() => {
    if (gameState.isLoaded) {
      localStorage.setItem('jomonGameState', JSON.stringify(gameState));
    }
  }, [gameState]);

  const unlockTech = (techId) => {
    if (!gameState.unlockedTechs.includes(techId)) {
      setGameState(s => ({ ...s, unlockedTechs: [...s.unlockedTechs, techId] }));
    }
  };

  const canUnlockTech = (techId) => {
    const tech = TECHNOLOGIES[techId];
    if (!tech) return false;
    return tech.requires.every(req => gameState.unlockedTechs.includes(req));
  };

  const addInventory = (item, amount = 1) => {
    setGameState(s => ({
      ...s,
      inventory: { ...s.inventory, [item]: (s.inventory[item] || 0) + amount }
    }));
  };

  const removeInventory = (item, amount = 1) => {
    setGameState(s => ({
      ...s,
      inventory: { ...s.inventory, [item]: Math.max(0, (s.inventory[item] || 0) - amount) }
    }));
  };

  const hasInventory = (item, amount = 1) => {
    return (gameState.inventory[item] || 0) >= amount;
  };

  const addMoney = (amount) => {
    setGameState(s => ({ ...s, money: s.money + amount }));
  };

  const advanceDay = () => {
    setGameState(s => {
      const newDay = s.day + 1;
      const seasons = ['spring', 'summer', 'autumn', 'winter'];
      const seasonIndex = Math.floor((newDay - 1) / 30) % 4;
      return { ...s, day: newDay, season: seasons[seasonIndex] };
    });
  };

  const unlockDeerPart = (partId) => {
    if (!gameState.unlockedDeerParts.includes(partId)) {
      setGameState(s => ({ ...s, unlockedDeerParts: [...s.unlockedDeerParts, partId] }));
    }
  };

  const unlockRecipe = (recipeId) => {
    if (!gameState.unlockedRecipes.includes(recipeId)) {
      setGameState(s => ({ ...s, unlockedRecipes: [...s.unlockedRecipes, recipeId] }));
    }
  };

  const hireWorker = (type, name) => {
    const id = `worker_${Date.now()}`;
    setGameState(s => ({
      ...s,
      workers: [...s.workers, { id, type, name, level: 1, exp: 0 }]
    }));
  };

  const addWorkerExp = (workerId, exp) => {
    setGameState(s => ({
      ...s,
      workers: s.workers.map(w => {
        if (w.id === workerId) {
          const newExp = w.exp + exp;
          const newLevel = Math.floor(newExp / 100) + 1;
          return { ...w, exp: newExp, level: Math.min(newLevel, 10) };
        }
        return w;
      })
    }));
  };

  const setMenu = (recipes) => {
    setGameState(s => ({ ...s, restaurantMenu: recipes }));
  };

  const addReputation = (amount) => {
    setGameState(s => ({ ...s, reputation: Math.max(0, s.reputation + amount) }));
  };

  const incrementCustomersServed = () => {
    setGameState(s => ({ ...s, customersServed: s.customersServed + 1 }));
  };

  const incrementHunts = () => {
    setGameState(s => ({ ...s, totalHunts: s.totalHunts + 1 }));
  };

  const increaseTrapLevel = () => {
    setGameState(s => ({ ...s, trapLevel: Math.min(s.trapLevel + 1, 10) }));
  };

  const increaseHuntingSkill = () => {
    setGameState(s => ({ ...s, huntingSkill: Math.min(s.huntingSkill + 1, 10) }));
  };

  const incrementForestVisits = () => {
    setGameState(s => ({ 
      ...s, 
      forestVisits: s.forestVisits + 1,
      forestFamiliarity: Math.min(s.forestFamiliarity + 0.5, 100),
      dailyTasks: { ...s.dailyTasks, visitedForest: true }
    }));
  };

  const advanceTutorial = () => {
    setGameState(s => ({
      ...s,
      tutorial: { ...s.tutorial, step: s.tutorial.step + 1 }
    }));
  };

  const completeTutorial = () => {
    setGameState(s => ({
      ...s,
      tutorial: { step: 10, completed: true }
    }));
  };

  const markTaskGathered = () => {
    setGameState(s => ({ ...s, dailyTasks: { ...s.dailyTasks, gathered: true } }));
  };

  const markTaskCrafted = () => {
    setGameState(s => ({ ...s, dailyTasks: { ...s.dailyTasks, crafted: true } }));
  };

  const markTaskCooked = () => {
    setGameState(s => ({ ...s, dailyTasks: { ...s.dailyTasks, cooked: true } }));
  };

  const incrementTrapsPlaced = () => {
    setGameState(s => ({ ...s, trapsPlaced: s.trapsPlaced + 1 }));
  };

  const incrementAnimalsButchered = () => {
    setGameState(s => ({ ...s, animalsButchered: s.animalsButchered + 1 }));
  };

  const incrementToolsCrafted = () => {
    setGameState(s => ({ ...s, toolsCrafted: s.toolsCrafted + 1 }));
  };

  const increaseTrapWorkerSkill = (amount) => {
    setGameState(s => ({ ...s, trapWorkerSkill: s.trapWorkerSkill + amount }));
  };

  const increaseTrapSkill = (amount) => {
    setGameState(s => ({ ...s, trapSkill: Math.min(s.trapSkill + amount, 100) }));
  };

  const increaseTrackingSkill = (amount) => {
    setGameState(s => ({ ...s, trackingSkill: Math.min(s.trackingSkill + amount, 100) }));
  };

  const increasePotteryLevel = () => {
    setGameState(s => ({ ...s, potteryLevel: s.potteryLevel + 1 }));
  };

  const checkButcheringSkill = () => {
    setGameState(s => {
      if (!s.hasButcheringSkill && s.animalsButchered >= 3) {
        return { ...s, hasButcheringSkill: true };
      }
      return s;
    });
  };

  const consumeStamina = (amount) => {
    setGameState(s => ({
      ...s,
      currentStamina: Math.max(0, s.currentStamina - amount),
      actionsToday: s.actionsToday + 1
    }));
  };

  const increaseCookingSkill = (amount) => {
    setGameState(s => ({ ...s, cookingSkill: s.cookingSkill + amount }));
  };

  const eatFood = (itemKey, isCooked = true) => {
    setGameState(s => {
      if ((s.inventory[itemKey] || 0) < 1) return s;
      
      const baseRecovery = isCooked 
        ? (itemKey === 'roastedMeat' ? 25 : itemKey === 'skewer' ? 25 : itemKey === 'stew' ? 40 : itemKey === 'boneBrothSoup' ? 40 : itemKey === 'liverDish' ? 30 : itemKey === 'smokedMeat' ? 35 : itemKey === 'fermentedDish' ? 40 : 20)
        : (itemKey === 'mushrooms' ? 10 : 8);
      
      const skillMultiplier = isCooked ? 1 : 0.5;
      const recovery = baseRecovery + (s.cookingSkill * skillMultiplier);
      
      return {
        ...s,
        inventory: { ...s.inventory, [itemKey]: s.inventory[itemKey] - 1 },
        currentStamina: Math.min(s.maxStamina, s.currentStamina + recovery),
        ateToday: true,
        dailyTasks: { ...s.dailyTasks, ate: true }
      };
    });
  };

  const endDay = () => {
    setGameState(s => {
      const newDayCount = (s.dayCount || 0) + 1;
      
      // Calculate season based on dayCount (starting from April 1)
      const dayOfYear = ((newDayCount - 1) % 360) + 1;
      let currentSeason = 'spring';
      if (dayOfYear >= 1 && dayOfYear <= 90) currentSeason = 'spring';
      else if (dayOfYear >= 91 && dayOfYear <= 180) currentSeason = 'summer';
      else if (dayOfYear >= 181 && dayOfYear <= 270) currentSeason = 'autumn';
      else currentSeason = 'winter';
      
      // Automatic daily food consumption
      let requiredFoodUnits = 2;
      let newInventory = { ...s.inventory };
      let foodConsumed = 0;
      
      // Try to consume raw food in order: berries → sansai → mushrooms → herbs
      const consumptionOrder = ['berries', 'sansai', 'mushrooms', 'herbs'];
      for (const foodType of consumptionOrder) {
        while (requiredFoodUnits > 0 && (newInventory[foodType] || 0) > 0) {
          newInventory[foodType]--;
          requiredFoodUnits--;
          foodConsumed++;
        }
        if (requiredFoodUnits <= 0) break;
      }
      
      // If still not enough, try to consume 1 cooked dish
      if (requiredFoodUnits > 0) {
        const cookedDishes = ['roastedMeat', 'skewer', 'stew', 'boneBrothSoup', 'liverDish', 'smokedMeat', 'fermentedDish'];
        for (const dish of cookedDishes) {
          if ((newInventory[dish] || 0) > 0) {
            newInventory[dish]--;
            requiredFoodUnits = 0;
            foodConsumed++;
            break;
          }
        }
      }
      
      // Determine if ate enough today
      const ateEnough = requiredFoodUnits <= 0;
      
      // Apply penalty to maxStamina only if didn't eat enough
      let newMaxStamina = s.maxStamina;
      if (!ateEnough) {
        newMaxStamina = Math.max(40, s.maxStamina - 10);
      }
      
      return {
        ...s,
        dayCount: newDayCount,
        day: s.day + 1,
        season: currentSeason,
        inventory: newInventory,
        actionsToday: 0,
        maxStamina: newMaxStamina,
        currentStamina: newMaxStamina,
        ateToday: ateEnough,
        dailyTasks: {
          visitedForest: false,
          gathered: false,
          crafted: false,
          cooked: false,
          ate: false
        }
      };
    });
  };

  const checkRestaurantUnlock = () => {
    setGameState(s => {
      if (s.restaurantUnlocked) return s;
      
      const hasFire = s.unlockedTechs.includes('fire');
      const canUnlock = hasFire &&
                       s.hasButcheringSkill &&
                       s.potteryLevel >= 3 &&
                       s.cookingSkill >= 10 &&
                       s.dayCount >= 3;
      
      if (canUnlock) {
        return { ...s, restaurantUnlocked: true };
      }
      return s;
    });
  };

  const resetGame = () => {
    localStorage.removeItem('jomonGameState');
    setGameState({
      day: 1,
      season: 'spring',
      money: 0,
      reputation: 0,
      trapLevel: 0,
      huntingSkill: 0,
      forestVisits: 0,
      trapsPlaced: 0,
      animalsButchered: 0,
      toolsCrafted: 0,
      trapWorkerSkill: 0,
      potteryLevel: 0,
      hasButcheringSkill: false,
      currentStamina: 100,
      maxStamina: 100,
      cookingSkill: 0,
      dayCount: 1,
      actionsToday: 0,
      ateToday: false,
      restaurantUnlocked: false,
      trapSkill: 0,
      trackingSkill: 0,
      forestFamiliarity: 0,
      unlockedTechs: [],
      unlockedDeerParts: [],
      unlockedRecipes: [],
      inventory: { ...DEFAULT_INVENTORY },
      workers: [],
      restaurantMenu: [],
      customersServed: 0,
      totalHunts: 0,
      isLoaded: true
    });
  };

  return (
    <GameContext.Provider value={{
      gameState,
      unlockTech,
      canUnlockTech,
      addInventory,
      removeInventory,
      hasInventory,
      addMoney,
      advanceDay,
      unlockDeerPart,
      unlockRecipe,
      hireWorker,
      addWorkerExp,
      setMenu,
      addReputation,
      incrementCustomersServed,
      incrementHunts,
      increaseTrapLevel,
      increaseHuntingSkill,
      incrementForestVisits,
      incrementTrapsPlaced,
      incrementAnimalsButchered,
      incrementToolsCrafted,
      increaseTrapWorkerSkill,
      increasePotteryLevel,
      checkButcheringSkill,
      consumeStamina,
      increaseCookingSkill,
      eatFood,
      endDay,
      checkRestaurantUnlock,
      increaseTrapSkill,
      increaseTrackingSkill,
      resetGame,
      eatFood,
      advanceTutorial,
      completeTutorial,
      markTaskGathered,
      markTaskCrafted,
      markTaskCooked,
      TECHNOLOGIES,
      DEER_PARTS,
      RECIPES,
      SEASONS,
      PLANT_CATALOG
      }}>
      {children}
      </GameContext.Provider>
      );
}

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};