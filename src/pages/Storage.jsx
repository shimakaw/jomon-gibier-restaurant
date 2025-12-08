import React, { useState } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import StaminaBar from '@/components/game/StaminaBar';
import BackButton from '@/components/game/BackButton';
import MiniMapNavigation from '@/components/game/MiniMapNavigation';
import ActionButton from '@/components/game/ActionButton';
import { motion, AnimatePresence } from 'framer-motion';

const INVENTORY_CATEGORIES = {
  tools: {
    label: '道具',
    icon: '🛠️',
    items: {
      rope: { name: '縄', icon: '🪢' },
      trap: { name: '罠', icon: '🪤' },
      stoneKnife: { name: '石包丁', icon: '🔪' },
      stoneAxe: { name: '石斧', icon: '🪓' },
      pottery: { name: '土器', icon: '🏺' }
    }
  },
  materials: {
    label: '素材',
    icon: '📦',
    items: {
      wood: { name: '木材', icon: '🪵' },
      stone: { name: '石', icon: '🪨' },
      plantFiber: { name: '植物繊維', icon: '🌿' },
      clay: { name: '粘土', icon: '🧱' }
    }
  },
  rawFood: {
    label: '森の恵み',
    icon: '🌲',
    items: {
      acorns: { name: 'どんぐり', icon: '🌰', edible: false },
      mushrooms: { name: 'キノコ', icon: '🍄', edible: true },
      sansai: { name: '山菜', icon: '🌿', edible: true },
      berries: { name: '木の実', icon: '🫐', edible: true },
      herbs: { name: '草・薬草', icon: '🌾', edible: false }
    }
  },
  meat: {
    label: '動物の恵み',
    icon: '🦌',
    items: {
      rawMeat: { name: '生肉', icon: '🥩' },
      bones: { name: '骨', icon: '🦴' },
      skin: { name: '皮', icon: '🦺' },
      sinew: { name: '腱', icon: '🧵' },
      fat: { name: '脂', icon: '🧈' },
      antlers: { name: '角', icon: '🦌' },
      liver: { name: '肝臓', icon: '🫀' },
      heart: { name: '心臓', icon: '❤️' },
      loin: { name: 'ロース', icon: '🥩' },
      shoulder: { name: '肩肉', icon: '🍖' },
      leg: { name: 'もも肉', icon: '🍗' },
      ribs: { name: 'あばら肉', icon: '🍖' },
      neck: { name: '首肉', icon: '🥩' }
    }
  },
  cookedFood: {
    label: '料理',
    icon: '🍲',
    items: {
      roastedMeat: { name: '丸焼き', icon: '🍖' },
      skewer: { name: '串焼き', icon: '🥩' },
      stew: { name: '煮込み', icon: '🥘' },
      boneBrothSoup: { name: '骨スープ', icon: '🍲' },
      liverDish: { name: '肝炙り', icon: '🫀' },
      smokedMeat: { name: '燻製', icon: '🥓' },
      fermentedDish: { name: '発酵料理', icon: '🫕' }
    }
  }
};

function StorageContent() {
  const { gameState, eatFood } = useGame();
  const [selectedTab, setSelectedTab] = useState('tools');
  const [eatResult, setEatResult] = useState(null);

  const handleEat = (itemKey, isCooked) => {
    const category = isCooked ? INVENTORY_CATEGORIES.cookedFood : INVENTORY_CATEGORIES.rawFood;
    const item = category.items[itemKey];
    
    eatFood(itemKey, isCooked);
    
    const message = isCooked 
      ? `丁寧に調理した${item.name}を食べて、しっかり体力が回復した。`
      : `森で採れた${item.name}をそのまま食べた。少しだけ体力が回復した。`;
    
    setEatResult({ item, message });
    setTimeout(() => setEatResult(null), 2500);
  };

  const getCategoryTotal = (categoryKey) => {
    const category = INVENTORY_CATEGORIES[categoryKey];
    return Object.keys(category.items).reduce((sum, key) => sum + (gameState.inventory[key] || 0), 0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-950 via-stone-900 to-stone-900 p-4 pb-24">
      <div className="max-w-2xl mx-auto space-y-4">
        <BackButton />
        <StaminaBar />
        <ResourceBar />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-amber-900/40 to-stone-800/40 rounded-3xl p-6 border border-amber-800/30"
        >
          <div className="text-center mb-6">
            <span className="text-5xl">📦</span>
            <h1 className="text-2xl font-bold text-amber-100 mt-2">倉庫 / 持ち物</h1>
            <p className="text-amber-300/60 text-sm">集めた素材や料理を確認できます</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {Object.entries(INVENTORY_CATEGORIES).map(([key, category]) => (
              <button
                key={key}
                onClick={() => setSelectedTab(key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                  selectedTab === key
                    ? 'bg-amber-700 text-amber-100 shadow-lg'
                    : 'bg-stone-800/60 text-stone-400 hover:bg-stone-700/60'
                }`}
              >
                <span className="text-xl">{category.icon}</span>
                <span className="text-sm font-medium">{category.label}</span>
                <span className="text-xs bg-black/30 px-2 py-0.5 rounded">
                  {getCategoryTotal(key)}
                </span>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="bg-stone-900/40 rounded-2xl p-4 min-h-[300px]">
            {Object.entries(INVENTORY_CATEGORIES[selectedTab].items).map(([itemKey, item]) => {
              const count = gameState.inventory[itemKey] || 0;
              const canEat = (selectedTab === 'rawFood' && item.edible) || selectedTab === 'cookedFood';
              
              return (
                <motion.div
                  key={itemKey}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center justify-between p-3 mb-2 bg-stone-800/60 rounded-xl hover:bg-stone-700/60 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{item.icon}</span>
                    <div>
                      <p className="text-stone-200 font-medium">{item.name}</p>
                      <p className="text-stone-500 text-xs">x {count}</p>
                    </div>
                  </div>
                  
                  {canEat && count > 0 && (
                    <ActionButton
                      onClick={() => handleEat(itemKey, selectedTab === 'cookedFood')}
                      variant="success"
                      size="sm"
                      disabled={gameState.currentStamina >= gameState.maxStamina}
                    >
                      自分で食べる
                    </ActionButton>
                  )}
                  
                  {count === 0 && (
                    <span className="text-stone-600 text-xs">在庫なし</span>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Eat result popup */}
        <AnimatePresence>
          {eatResult && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed bottom-32 left-1/2 transform -translate-x-1/2 z-50 bg-green-900/90 backdrop-blur-sm px-6 py-4 rounded-2xl border border-green-700/50 shadow-2xl max-w-sm"
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl">{eatResult.item.icon}</span>
                <p className="text-green-100 text-sm">{eatResult.message}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <MiniMapNavigation currentPage="Storage" />
    </div>
  );
}

export default function Storage() {
  return (
    <GameProvider>
      <StorageContent />
    </GameProvider>
  );
}