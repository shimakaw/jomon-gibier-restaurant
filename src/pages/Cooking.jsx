import React, { useState, useEffect } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import StaminaBar from '@/components/game/StaminaBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import MiniMapNavigation from '@/components/game/MiniMapNavigation';
import TutorialBubble from '@/components/game/TutorialBubble';
import { motion, AnimatePresence } from 'framer-motion';

function CookingContent() {
  const { gameState, RECIPES, INGREDIENTS, addInventory, removeInventory, hasInventory, unlockRecipe, consumeStamina, increaseCookingSkill, eatFood, checkRestaurantUnlock, advanceTutorial, markTaskCooked, SEASONS } = useGame();
  const [cooking, setCooking] = useState(null);
  const [result, setResult] = useState(null);
  const [eating, setEating] = useState(null);
  const [showRestaurantUnlock, setShowRestaurantUnlock] = useState(false);
  const season = SEASONS[gameState.season];

  useEffect(() => {
    if (gameState.tutorial.step === 6) {
      advanceTutorial();
    }
  }, []);

  const hasFire = gameState.unlockedTechs.includes('fire');
  const hasButcheringSkill = gameState.hasButcheringSkill;
  const potteryLevel = gameState.potteryLevel || 0;

  const getRecipeUnlockStatus = (recipe) => {
    // Check fire requirement
    if (recipe.requires.includes('fire') && !hasFire) {
      return { unlocked: false, reason: '火の技術が必要' };
    }

    // Check knife requirement
    if (recipe.requires.includes('stoneKnife') && !gameState.unlockedTechs.includes('stoneKnife')) {
      return { unlocked: false, reason: '石包丁が必要' };
    }

    // Check pottery level requirement
    if (recipe.potteryLevel && potteryLevel < recipe.potteryLevel) {
      return { unlocked: false, reason: `土器の技術をもっと高める必要がある（現在Lv.${potteryLevel}/${recipe.potteryLevel}）` };
    }

    // Check boiling requirement
    if (recipe.requires.includes('boiling') && !gameState.unlockedTechs.includes('boiling')) {
      return { unlocked: false, reason: '煮る技術が必要（土器Lv.2以上）' };
    }

    // Check bone broth requirement
    if (recipe.requires.includes('boneBroth') && !gameState.unlockedTechs.includes('boneBroth')) {
      return { unlocked: false, reason: '骨スープの技術が必要' };
    }

    // Check preservation requirement
    if (recipe.requires.includes('preservation') && !gameState.unlockedTechs.includes('preservation')) {
      return { unlocked: false, reason: '保存の技術が必要' };
    }

    // Check fermentation requirement
    if (recipe.requires.includes('fermentation') && !gameState.unlockedTechs.includes('fermentation')) {
      return { unlocked: false, reason: '発酵の技術が必要' };
    }

    return { unlocked: true };
  };

  const canCook = (recipe) => {
    // Check unlock status
    const unlockStatus = getRecipeUnlockStatus(recipe);
    if (!unlockStatus.unlocked) return false;
    
    // Check ingredients
    return Object.entries(recipe.ingredients).every(([item, amount]) => {
      return hasInventory(item, amount);
    });
  };

  const isUnlocked = (recipe) => {
    return getRecipeUnlockStatus(recipe).unlocked;
  };

  const cook = (recipe) => {
    if (!canCook(recipe) || gameState.currentStamina < 5) return;
    
    setCooking(recipe.id);
    consumeStamina(5);
    
    // Remove ingredients
    Object.entries(recipe.ingredients).forEach(([item, amount]) => {
      removeInventory(item, amount);
    });

    setTimeout(() => {
      // Add cooked dish to inventory
      addInventory(recipe.id, 1);
      
      // Unlock recipe if new
      if (!gameState.unlockedRecipes.includes(recipe.id)) {
        unlockRecipe(recipe.id);
      }

      // Increase cooking skill based on recipe complexity
      let skillGain = 0.5; // default for roastedMeat
      if (recipe.id === 'skewer' || recipe.id === 'offal') skillGain = 1;
      if (recipe.id === 'stew' || recipe.id === 'boneBrothSoup') skillGain = 1.5;
      if (recipe.id === 'driedMeat' || recipe.id === 'preservedMeat') skillGain = 1.8;
      if (recipe.id === 'sausage' || recipe.id === 'fermentedDish') skillGain = 2;
      
      increaseCookingSkill(skillGain);
      
      // Mark task and tutorial
      markTaskCooked();
      if (gameState.tutorial.step === 7) {
        advanceTutorial();
      }
      
      // Check restaurant unlock
      const wasUnlocked = gameState.restaurantUnlocked;
      checkRestaurantUnlock();
      
      setTimeout(() => {
        if (!wasUnlocked && gameState.restaurantUnlocked) {
          setShowRestaurantUnlock(true);
        }
      }, 500);

      setResult({ recipe, isNew: !gameState.unlockedRecipes.includes(recipe.id), skillGain });
      setCooking(null);
    }, 2000);
  };

  const handleEat = (recipe) => {
    if ((gameState.inventory[recipe.id] || 0) < 1) return;
    
    setEating(recipe.id);
    eatFood(recipe.id, true);
    
    setTimeout(() => setEating(null), 1500);
  };

  const recipes = Object.values(RECIPES);

  return (
    <div className="min-h-screen relative overflow-hidden p-4">
      <TutorialBubble 
        step={gameState.tutorial.step} 
        onNext={advanceTutorial} 
        show={gameState.tutorial.step === 7} 
      />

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
        <StaminaBar />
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

          {/* Progress warnings */}
          {!hasFire && (
            <div className="bg-red-900/30 rounded-xl p-3 mb-4 border border-red-800/30">
              <p className="text-red-300 text-sm text-center">
                🔥 まだ火の技術がないため、料理ができない。
              </p>
            </div>
          )}
          
          {hasFire && !hasButcheringSkill && (
            <div className="bg-amber-900/30 rounded-xl p-3 mb-4 border border-amber-800/30">
              <p className="text-amber-300 text-sm text-center">
                まだ解体の技術がないため、丸ごと焼くことしかできない。
              </p>
            </div>
          )}

          {potteryLevel < 5 && (
            <div className="bg-stone-800/60 rounded-xl p-3 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-stone-400 text-sm">土器の技術</span>
                <span className="text-amber-400 font-bold">Lv.{potteryLevel}/5</span>
              </div>
              <div className="w-full bg-stone-700 rounded-full h-2 mt-2 overflow-hidden">
                <div 
                  className="bg-amber-600 h-full transition-all"
                  style={{ width: `${(potteryLevel / 5) * 100}%` }}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3">
            {recipes.map((recipe, i) => {
              const unlockStatus = getRecipeUnlockStatus(recipe);
              const available = canCook(recipe);
              const learned = gameState.unlockedRecipes.includes(recipe.id);
              const hasIngredients = Object.entries(recipe.ingredients).every(([item, amount]) => hasInventory(item, amount));
              
              return (
                <motion.div
                  key={recipe.id}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.08 }}
                  className={`bg-stone-800/60 rounded-2xl p-4 border ${!unlockStatus.unlocked ? 'border-stone-800/50 opacity-40' : 'border-stone-700/30'}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <span className="text-4xl">{recipe.icon}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-stone-200 font-semibold">{recipe.name}</p>
                          {learned && <span className="text-xs bg-green-800/50 text-green-400 px-2 py-0.5 rounded">習得済み</span>}
                          {!unlockStatus.unlocked && <span className="text-stone-500 text-sm">🔒</span>}
                        </div>
                        
                        {unlockStatus.unlocked ? (
                          <>
                           <p className="text-stone-500 text-xs mt-1">{recipe.description}</p>
                           <div className="flex items-center gap-3 mt-1 text-xs text-stone-400">
                             <span>⭐ {recipe.satisfaction}</span>
                             <span>🐚 {recipe.price}</span>
                           </div>
                           <div className="mt-2 space-y-1">
                             <p className="text-stone-400 text-xs font-medium">必要な材料：</p>
                             {Object.entries(recipe.ingredients).map(([item, amount]) => {
                               const hasEnough = hasInventory(item, amount);
                               const current = gameState.inventory[item] || 0;
                               const ingredientData = INGREDIENTS[item];
                               const displayName = ingredientData ? ingredientData.nameJP : item;
                               const displayIcon = ingredientData ? ingredientData.icon : '📦';
                               return (
                                 <div 
                                   key={item} 
                                   className={`flex items-center justify-between text-xs px-2 py-1 rounded ${hasEnough ? 'bg-green-900/20 text-green-300' : 'bg-red-900/20 text-red-300'}`}
                                 >
                                   <span className="flex items-center gap-1">
                                     <span>{displayIcon}</span>
                                     <span>{displayName}</span>
                                   </span>
                                   <span className="font-medium">
                                     {current}/{amount}
                                   </span>
                                 </div>
                               );
                             })}
                           </div>
                           {!hasIngredients && (
                             <p className="text-red-400 text-xs mt-2">❌ 材料が不足しています</p>
                           )}
                          </>
                        ) : (
                          <p className="text-stone-500 text-xs mt-1">{unlockStatus.reason}</p>
                        )}
                      </div>
                    </div>
                    <ActionButton
                      onClick={() => cook(recipe)}
                      disabled={!available || cooking !== null || !unlockStatus.unlocked}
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
          <div className="grid grid-cols-1 gap-2">
            {recipes.filter(r => (gameState.inventory[r.id] || 0) > 0).map(recipe => {
              const baseRecovery = recipe.satisfaction + 10;
              const recovery = baseRecovery + Math.floor(gameState.cookingSkill);
              
              return (
                <div key={recipe.id} className="flex items-center justify-between bg-stone-700/50 px-3 py-2 rounded-xl">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{recipe.icon}</span>
                    <div>
                      <span className="text-stone-300 text-sm font-medium">{recipe.name}</span>
                      <p className="text-green-400 text-xs">体力 +{recovery}</p>
                    </div>
                    <span className="text-stone-400 text-sm">x{gameState.inventory[recipe.id]}</span>
                  </div>
                  <ActionButton
                    onClick={() => handleEat(recipe)}
                    disabled={eating !== null}
                    variant="success"
                    size="sm"
                  >
                    {eating === recipe.id ? '...' : '食べる'}
                  </ActionButton>
                </div>
              );
            })}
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
              className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4"
              onClick={() => setResult(null)}
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-gradient-to-br from-orange-900 to-stone-800 rounded-3xl w-full max-w-md border-2 border-orange-700/50 flex flex-col"
                style={{ maxHeight: '70vh' }}
              >
                {/* Header */}
                <div className="flex-shrink-0 text-center pt-6 px-6">
                  <motion.span 
                    className="text-6xl block"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring' }}
                  >
                    {result.recipe.icon}
                  </motion.span>
                  <h3 className="text-xl font-bold text-orange-100 mt-4">{result.recipe.name}</h3>
                </div>

                {/* Scrollable content */}
                <div className="flex-1 overflow-y-auto px-6 text-center" style={{ minHeight: 0 }}>
                  {result.isNew && (
                    <p className="text-amber-400 mb-2">🆕 新レシピ習得！</p>
                  )}
                  <p className="text-green-400 mb-2 text-sm">
                    料理スキル +{result.skillGain.toFixed(1)}
                  </p>
                  <p className="text-stone-400 mb-2 text-sm">
                    提供できます • ⭐ 満足度 {result.recipe.satisfaction}
                  </p>
                  {gameState.cookingSkill >= 5 && (
                    <p className="text-amber-300 text-xs">
                      💡 料理の経験が増えるほど、体力の回復量が上がる
                    </p>
                  )}
                </div>

                {/* Fixed button at bottom */}
                <div className="flex-shrink-0 px-6 pb-6 pt-4 border-t border-orange-700/30">
                  <div className="flex justify-center">
                    <ActionButton onClick={() => setResult(null)} variant="primary" size="lg" className="min-w-[200px]">
                      続ける
                    </ActionButton>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Restaurant unlock notification */}
        <AnimatePresence>
          {showRestaurantUnlock && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 px-4"
              onClick={() => setShowRestaurantUnlock(false)}
            >
              <motion.div
                initial={{ scale: 0.8, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-gradient-to-br from-amber-900 to-orange-900 rounded-3xl w-full max-w-md border-2 border-amber-600/50 flex flex-col"
                style={{ maxHeight: '70vh' }}
              >
                {/* Header */}
                <div className="flex-shrink-0 text-center pt-6 px-6">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring' }}
                    className="text-6xl mb-3"
                  >
                    🏪
                  </motion.div>
                  <h3 className="text-xl font-bold text-amber-100 mb-3">小さな縄文ジビエの店を開く準備ができた。</h3>
                </div>

                {/* Scrollable content */}
                <div className="flex-1 overflow-y-auto px-6 text-center" style={{ minHeight: 0 }}>
                  <p className="text-stone-200 text-sm leading-relaxed">
                    火を扱い、解体を覚え、土器で煮込みも作れるようになった。<br/>
                    毎日の食事に困らないだけの腕前がついた今なら、<br/>
                    村の仲間に料理をふるまってもいいかもしれない。
                  </p>
                </div>

                {/* Fixed button at bottom */}
                <div className="flex-shrink-0 px-6 pb-6 pt-4 border-t border-amber-700/30">
                  <div className="flex justify-center">
                    <ActionButton onClick={() => setShowRestaurantUnlock(false)} variant="primary" size="lg" className="min-w-[200px]">
                      続ける
                    </ActionButton>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <MiniMapNavigation currentPage="Cooking" />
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