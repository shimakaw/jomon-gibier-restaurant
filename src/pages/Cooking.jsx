import React, { useState } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import { motion, AnimatePresence } from 'framer-motion';

function CookingContent() {
  const { gameState, RECIPES, addInventory, removeInventory, hasInventory, unlockRecipe, SEASONS } = useGame();
  const [cooking, setCooking] = useState(null);
  const [result, setResult] = useState(null);
  const season = SEASONS[gameState.season];

  const canCook = (recipe) => {
    // Check tech requirements
    if (!recipe.requires.every(tech => gameState.unlockedTechs.includes(tech))) return false;
    // Check ingredients
    return Object.entries(recipe.ingredients).every(([item, amount]) => hasInventory(item, amount));
  };

  const isUnlocked = (recipe) => {
    return recipe.requires.every(tech => gameState.unlockedTechs.includes(tech));
  };

  const cook = (recipe) => {
    if (!canCook(recipe)) return;
    
    setCooking(recipe.id);
    
    // Remove ingredients
    Object.entries(recipe.ingredients).forEach(([item, amount]) => removeInventory(item, amount));

    setTimeout(() => {
      // Add cooked dish to inventory
      addInventory(recipe.id, 1);
      
      // Unlock recipe if new
      if (!gameState.unlockedRecipes.includes(recipe.id)) {
        unlockRecipe(recipe.id);
      }

      setResult({ recipe, isNew: !gameState.unlockedRecipes.includes(recipe.id) });
      setCooking(null);
    }, 2000);
  };

  const recipes = Object.values(RECIPES);

  return (
    <div className="min-h-screen relative overflow-hidden p-4">
      {/* Cooking Fire Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1525193612622-54284d623504?w=1600&q=80" 
          alt="Campfire cooking"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-orange-950/70 via-amber-900/70 to-stone-900/80" />
      </div>

      <div className="max-w-lg mx-auto space-y-4 relative z-10">
        <BackButton />
        <ResourceBar />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-orange-900/85 to-stone-800/85 backdrop-blur-md rounded-3xl p-6 border-2 border-orange-700/50 shadow-2xl"
          style={{
            boxShadow: 'inset 0 -4px 8px rgba(0,0,0,0.4), 0 8px 24px rgba(0,0,0,0.6)'
          }}
        >
          <div className="text-center mb-6">
            <span className="text-5xl">🍳</span>
            <h1 className="text-2xl font-bold text-orange-100 mt-2">調理</h1>
            <p className="text-orange-300/60 text-sm">焼く・煮る・串焼き・スープなどの料理を作ります</p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {recipes.map((recipe, i) => {
              const unlocked = isUnlocked(recipe);
              const available = canCook(recipe);
              const learned = gameState.unlockedRecipes.includes(recipe.id);
              
              return (
                <motion.div
                  key={recipe.id}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.08 }}
                  className={`bg-stone-800/60 rounded-2xl p-4 border ${!unlocked ? 'border-stone-800/50 opacity-40' : 'border-stone-700/30'}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{recipe.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-stone-200 font-semibold">{recipe.name}</p>
                          {learned && <span className="text-xs bg-green-800/50 text-green-400 px-2 py-0.5 rounded">習得済み</span>}
                          {!unlocked && <span className="text-stone-500">🔒</span>}
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-xs text-stone-400">
                          <span>⭐ {recipe.satisfaction}</span>
                          <span>🐚 {recipe.price}</span>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {Object.entries(recipe.ingredients).map(([item, amount]) => {
                            const hasEnough = hasInventory(item, amount);
                            const current = gameState.inventory[item] || 0;
                            return (
                              <span 
                                key={item} 
                                className={`text-xs px-2 py-0.5 rounded ${hasEnough ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}
                              >
                                {item} {current}/{amount}
                              </span>
                            );
                          })}
                        </div>
                        {unlocked && !available && (
                          <p className="text-red-400 text-xs mt-2">❌ 材料が不足しています</p>
                        )}
                      </div>
                    </div>
                    <ActionButton
                      onClick={() => cook(recipe)}
                      disabled={!available || cooking !== null || !unlocked}
                      variant="primary"
                      size="sm"
                    >
                      {cooking === recipe.id ? '...' : '調理'}
                    </ActionButton>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Cooked dishes inventory */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-stone-800/40 rounded-2xl p-4 border border-stone-700/30"
        >
          <h3 className="text-stone-300 font-medium mb-3">完成した料理</h3>
          <div className="flex flex-wrap gap-2">
            {recipes.filter(r => (gameState.inventory[r.id] || 0) > 0).map(recipe => (
              <div key={recipe.id} className="flex items-center gap-2 bg-stone-700/50 px-3 py-2 rounded-xl">
                <span className="text-xl">{recipe.icon}</span>
                <span className="text-stone-300 text-sm">{gameState.inventory[recipe.id]}</span>
              </div>
            ))}
            {!recipes.some(r => (gameState.inventory[r.id] || 0) > 0) && (
              <p className="text-stone-500 text-sm">まだ料理がありません</p>
            )}
          </div>
        </motion.div>

        {/* Result popup */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
              onClick={() => setResult(null)}
            >
              <div className="bg-gradient-to-br from-orange-900 to-stone-800 rounded-3xl p-6 max-w-sm w-full border border-orange-700/50 text-center">
                <motion.span 
                  className="text-7xl block"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring' }}
                >
                  {result.recipe.icon}
                </motion.span>
                <h3 className="text-xl font-bold text-orange-100 mt-4">{result.recipe.name}</h3>
                {result.isNew && (
                  <p className="text-amber-400 mt-2">🆕 新レシピ習得！</p>
                )}
                <p className="text-stone-400 mt-2 text-sm">
                  提供できます • ⭐ 満足度 {result.recipe.satisfaction}
                </p>
                <p className="text-orange-400/50 text-sm mt-4">タップして続ける</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function Cooking() {
  return (
    <GameProvider>
      <CookingContent />
    </GameProvider>
  );
}