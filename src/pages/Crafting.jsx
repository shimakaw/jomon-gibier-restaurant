import React, { useState, useEffect } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import StaminaBar from '@/components/game/StaminaBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import MiniMapNavigation from '@/components/game/MiniMapNavigation';
import TutorialBubble from '@/components/game/TutorialBubble';
import { motion, AnimatePresence } from 'framer-motion';

const CRAFTING_RECIPES = {
  tools: [
    { id: 'rope', name: 'Rope', icon: '🪢', cost: { plantFiber: 5 }, yields: { rope: 1 }, requires: 'rope' },
    { id: 'trap', name: 'Trap', icon: '🪤', cost: { rope: 2, wood: 3 }, yields: { trap: 1 }, requires: 'trap' },
    { id: 'stoneAxe', name: 'Stone Axe', icon: '🪓', cost: { stone: 3, wood: 2, rope: 1 }, yields: { stoneAxe: 1 }, requires: 'stoneAxe' },
    { id: 'stoneKnife', name: 'Stone Knife', icon: '🔪', cost: { stone: 2, wood: 1 }, yields: { stoneKnife: 1 }, requires: 'stoneKnife' },
    { id: 'pottery', name: 'Clay Pot', icon: '🏺', cost: { clay: 5 }, yields: { pottery: 1 }, requires: 'pottery' }
  ],
  boneCrafts: [
    { id: 'boneNeedle', name: 'Bone Needle', icon: '🪡', cost: { bones: 2 }, yields: { boneNeedle: 1 }, requires: 'stoneKnife' },
    { id: 'boneHook', name: 'Fishing Hook', icon: '🪝', cost: { bones: 3 }, yields: { boneHook: 1 }, requires: 'stoneKnife' },
    { id: 'boneFlute', name: 'Bone Flute', icon: '🎵', cost: { bones: 5 }, yields: { boneFlute: 1 }, requires: 'stoneKnife' }
  ],
  antlerCrafts: [
    { id: 'antlerTool', name: 'Antler Pick', icon: '⛏️', cost: { antlers: 1, rope: 1 }, yields: { antlerTool: 1 }, requires: 'stoneKnife' },
    { id: 'antlerDecor', name: 'Antler Decoration', icon: '🎀', cost: { antlers: 2 }, yields: { antlerDecor: 1, reputation: 5 }, requires: 'stoneKnife' }
  ],
  leather: [
    { id: 'leatherStrip', name: 'Leather Strip', icon: '📜', cost: { skin: 2 }, yields: { leatherStrip: 2 }, requires: 'stoneKnife' },
    { id: 'leatherBag', name: 'Leather Bag', icon: '👜', cost: { skin: 5, sinew: 2 }, yields: { leatherBag: 1 }, requires: 'stoneKnife' }
  ]
};

function CraftingContent() {
  const { gameState, addInventory, removeInventory, hasInventory, addReputation, increaseTrapLevel, incrementToolsCrafted, increasePotteryLevel, consumeStamina, advanceTutorial, markTaskCrafted } = useGame();
  const [crafting, setCrafting] = useState(null);
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState('tools');
  const [showPotteryUnlock, setShowPotteryUnlock] = useState(false);

  useEffect(() => {
    if (gameState.tutorial.step === 2) {
      advanceTutorial();
    }
  }, []);

  const canCraft = (recipe) => {
    if (recipe.requires && !gameState.unlockedTechs.includes(recipe.requires)) return false;
    return Object.entries(recipe.cost).every(([item, amount]) => hasInventory(item, amount));
  };

  const isUnlocked = (recipe) => {
    if (!recipe.requires) return true;
    return gameState.unlockedTechs.includes(recipe.requires);
  };

  const craft = (recipe) => {
    if (!canCraft(recipe) || gameState.currentStamina < 8) return;
    
    setCrafting(recipe.id);
    consumeStamina(8);
    Object.entries(recipe.cost).forEach(([item, amount]) => removeInventory(item, amount));

    setTimeout(() => {
      Object.entries(recipe.yields).forEach(([item, amount]) => {
        if (item === 'reputation') {
          addReputation(amount);
        } else {
          addInventory(item, amount);
        }
      });
      
      // Mark task as done
      markTaskCrafted();

      // Tutorial progression
      if (gameState.tutorial.step === 3 && recipe.id === 'rope') {
        advanceTutorial();
      }
      
      // Track hunting tool crafting
      if (['rope', 'trap', 'stoneAxe', 'stoneKnife'].includes(recipe.id)) {
        incrementToolsCrafted();
      }
      
      // Increase trapLevel when crafting traps
      if (recipe.id === 'trap') {
        increaseTrapLevel();
      }
      
      // Increase pottery level and check for unlock
      if (recipe.id === 'pottery') {
        const prevLevel = gameState.potteryLevel;
        increasePotteryLevel();
        if (prevLevel + 1 >= 5 && prevLevel < 5) {
          setTimeout(() => setShowPotteryUnlock(true), 500);
        }
      }
      
      setResult(recipe);
      setCrafting(null);
    }, 1500);
  };

  const tabs = [
    { id: 'tools', label: '道具', icon: '🛠️' },
    { id: 'boneCrafts', label: '骨', icon: '🦴' },
    { id: 'antlerCrafts', label: '角', icon: '🦌' },
    { id: 'leather', label: '革', icon: '📜' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-800 via-stone-900 to-stone-900 p-4 pb-24">
      <TutorialBubble 
        step={gameState.tutorial.step} 
        onNext={advanceTutorial} 
        show={gameState.tutorial.step === 3} 
      />

      <div className="max-w-lg mx-auto space-y-4">
        <BackButton />
        <StaminaBar />
        <ResourceBar />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-stone-700/40 to-stone-800/40 rounded-3xl p-6 border border-stone-600/30"
        >
          <div className="text-center mb-6">
            <span className="text-5xl">🛠️</span>
            <h1 className="text-2xl font-bold text-stone-100 mt-2">加工</h1>
            <p className="text-stone-400 text-sm">罠・縄・石斧・石包丁・骨角の工芸品を作れます</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl whitespace-nowrap transition-colors ${
                  activeTab === tab.id 
                    ? 'bg-amber-700 text-amber-100' 
                    : 'bg-stone-700/50 text-stone-400 hover:bg-stone-700'
                }`}
              >
                <span>{tab.icon}</span>
                <span className="text-sm font-medium">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {CRAFTING_RECIPES[activeTab].map((recipe, i) => {
              const unlocked = isUnlocked(recipe);
              const available = canCraft(recipe);
              
              const isRope = recipe.id === 'rope';
              const shouldHighlight = gameState.tutorial.step === 3 && isRope;
              
              return (
                <motion.div
                  key={recipe.id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.08 }}
                  className={`bg-stone-800/60 rounded-2xl p-4 border ${!unlocked ? 'border-stone-800/50 opacity-40' : shouldHighlight ? 'border-amber-400 border-4 animate-pulse' : 'border-stone-700/30'}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{recipe.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-stone-200 font-semibold">{recipe.name}</p>
                          {!unlocked && <span className="text-stone-500">🔒</span>}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {Object.entries(recipe.cost).map(([item, amount]) => (
                            <span 
                              key={item} 
                              className={`text-xs px-2 py-0.5 rounded ${hasInventory(item, amount) ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}
                            >
                              {amount}x {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <ActionButton
                      onClick={() => craft(recipe)}
                      disabled={!available || crafting !== null || !unlocked}
                      variant="secondary"
                      size="sm"
                    >
                      {crafting === recipe.id ? '...' : '作る'}
                    </ActionButton>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Pottery mastery unlock notification */}
        <AnimatePresence>
          {showPotteryUnlock && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4"
              onClick={() => setShowPotteryUnlock(false)}
            >
              <motion.div
                initial={{ scale: 0.8, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-gradient-to-br from-amber-900 to-stone-800 rounded-3xl w-full max-w-md border-2 border-amber-600/50 flex flex-col"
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
                    🏺
                  </motion.div>
                  <h3 className="text-2xl font-bold text-amber-100 mb-3">技術の向上！</h3>
                </div>

                {/* Scrollable content */}
                <div className="flex-1 overflow-y-auto px-6 text-center" style={{ minHeight: 0 }}>
                  <p className="text-amber-200 text-lg mb-2">土器の技術が上がり、</p>
                  <p className="text-stone-300 text-sm">煮込み料理ができるようになった。</p>
                </div>

                {/* Fixed button at bottom */}
                <div className="flex-shrink-0 px-6 pb-6 pt-4 border-t border-amber-700/30">
                  <div className="flex justify-center">
                    <ActionButton onClick={() => setShowPotteryUnlock(false)} variant="primary" size="lg" className="min-w-[200px]">
                      続ける
                    </ActionButton>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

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
                className="bg-gradient-to-br from-stone-700 to-stone-800 rounded-3xl w-full max-w-md border-2 border-stone-600/50 flex flex-col"
                style={{ maxHeight: '70vh' }}
              >
                {/* Header */}
                <div className="flex-shrink-0 text-center pt-6 px-6">
                  <motion.span 
                    className="text-6xl block"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring' }}
                  >
                    {result.icon}
                  </motion.span>
                  <h3 className="text-xl font-bold text-stone-100 mt-4">完成: {result.name}</h3>
                </div>

                {/* Scrollable content */}
                <div className="flex-1 overflow-y-auto px-6 text-center" style={{ minHeight: 0 }}>
                  <div className="space-y-1">
                    {Object.entries(result.yields).map(([item, amount]) => (
                      <p key={item} className="text-green-400">+{amount} {item}</p>
                    ))}
                  </div>
                </div>

                {/* Fixed button at bottom */}
                <div className="flex-shrink-0 px-6 pb-6 pt-4 border-t border-stone-700/30">
                  <div className="flex justify-center">
                    <ActionButton onClick={() => setResult(null)} variant="success" size="lg" className="min-w-[200px]">
                      続ける
                    </ActionButton>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <MiniMapNavigation currentPage="Crafting" />
    </div>
  );
}

export default function Crafting() {
  return (
    <GameProvider>
      <CraftingContent />
    </GameProvider>
  );
}