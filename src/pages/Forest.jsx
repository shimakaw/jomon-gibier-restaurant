import React, { useState, useEffect } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import StaminaBar from '@/components/game/StaminaBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import MiniMapNavigation from '@/components/game/MiniMapNavigation';
import TutorialBubble from '@/components/game/TutorialBubble';
import { motion, AnimatePresence } from 'framer-motion';

const MATERIAL_SPOTS = [
  { name: '木', icon: '🪵', resources: { wood: 4 }, action: '伐採', position: { top: '20%', left: '70%' } },
  { name: '石', icon: '🪨', resources: { stone: 3 }, action: '採取', position: { top: '60%', left: '25%' } },
  { name: '植物繊維', icon: '🌿', resources: { plantFiber: 5 }, action: '収集', position: { top: '45%', left: '60%' } },
  { name: '粘土', icon: '🧱', resources: { clay: 2 }, action: '採掘', position: { top: '75%', left: '55%' } },
];

function ForestContent() {
  const { gameState, addInventory, consumeStamina, incrementForestVisits, increaseTrackingSkill, advanceTutorial, markTaskGathered, SEASONS, PLANT_CATALOG } = useGame();
  const [gathering, setGathering] = useState(null);
  const [gatheringType, setGatheringType] = useState(null);
  const [result, setResult] = useState(null);
  const season = SEASONS[gameState.season];

  useEffect(() => {
    if (gameState.tutorial.step === 0) {
      advanceTutorial();
    }
  }, []);

  // Calculate seasonal foraging chances
  const getSeasonalForageChances = () => {
    const currentSeason = gameState.season;
    const chances = {
      spring: { sansai: 0.6, herbs: 0.5, mushrooms: 0.2, berries: 0.1, acorns: 0 },
      summer: { berries: 0.6, herbs: 0.4, sansai: 0.3, mushrooms: 0.1, acorns: 0 },
      autumn: { acorns: 0.6, mushrooms: 0.5, berries: 0.4, sansai: 0.1, herbs: 0.1 },
      winter: { mushrooms: 0.15, herbs: 0.1, sansai: 0, berries: 0, acorns: 0 }
    };
    return chances[currentSeason] || chances.spring;
  };

  const startGathering = (spot, type = 'materials') => {
    if (gameState.currentStamina < 5) return;
    
    setGathering(spot);
    setGatheringType(type);
    setResult(null);
    consumeStamina(5);
    incrementForestVisits();

    setTimeout(() => {
      let rewards = {};
      
      if (type === 'food') {
        // Seasonal foraging
        const chances = getSeasonalForageChances();
        const foragedItems = {};
        
        Object.entries(chances).forEach(([foodType, chance]) => {
          const rolls = gameState.season === 'winter' ? 2 : 3; // Fewer rolls in winter
          for (let i = 0; i < rolls; i++) {
            if (Math.random() < chance) {
              foragedItems[foodType] = (foragedItems[foodType] || 0) + 1;
            }
          }
        });
        
        rewards = foragedItems;
      } else {
        // Regular materials gathering
        rewards = { ...spot.resources };
      }
      
      Object.entries(rewards).forEach(([item, amount]) => addInventory(item, amount));
      
      // Small tracking skill increase
      increaseTrackingSkill(0.5);
      
      // Mark task as done
      if (Object.keys(rewards).length > 0) {
        markTaskGathered();
        if (gameState.tutorial.step === 1) {
          advanceTutorial();
        }
      }
      
      setResult(rewards);
      setGathering(null);
      setGatheringType(null);
    }, 1500);
  };

  return (
    <div className="min-h-screen relative overflow-hidden p-4 pb-24">
      {/* Forest Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1511497584788-876760111969?w=1600&q=80" 
          alt="Deep forest"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-green-950/60 via-green-900/70 to-stone-900/80" />
      </div>

      <TutorialBubble 
        step={gameState.tutorial.step} 
        onNext={advanceTutorial} 
        show={gameState.tutorial.step === 1 || gameState.tutorial.step === 5} 
      />

      <div className="max-w-lg mx-auto space-y-4 relative z-10">
        <BackButton />
        <StaminaBar />
        <ResourceBar />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-green-900/85 to-stone-800/85 backdrop-blur-md rounded-3xl p-6 border-2 border-green-700/50 shadow-2xl"
          style={{
            boxShadow: 'inset 0 -4px 8px rgba(0,0,0,0.4), 0 8px 24px rgba(0,0,0,0.6)'
          }}
        >
          <div className="text-center mb-6">
            <div className="flex items-center justify-center gap-3 mb-2">
              <span className="text-5xl">{season.icon}</span>
              <h1 className="text-2xl font-bold text-green-100">{season.label}</h1>
            </div>
            <p className="text-green-300/80 text-sm">{season.hint}</p>
          </div>

          {/* Seasonal Foraging Button */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`bg-amber-900/40 rounded-2xl p-4 mb-4 border ${gameState.tutorial.step === 1 ? 'border-amber-400 border-4 animate-pulse' : 'border-amber-700/30'}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🌲</span>
                <div>
                  <p className="text-amber-100 font-semibold">季節の食料を探す</p>
                  <p className="text-amber-300/60 text-xs">{season.hint}</p>
                </div>
              </div>
              <ActionButton
                onClick={() => startGathering({ name: '季節の食料' }, 'food')}
                disabled={gathering !== null || gameState.currentStamina < 5}
                variant="success"
                size="md"
              >
                採取
              </ActionButton>
            </div>
          </motion.div>

          {/* Interactive Material Gathering Spots */}
          <div className="mt-4">
            <h3 className="text-green-200 font-medium mb-3 text-sm">素材を集める</h3>
            <div className="relative h-80 bg-stone-900/40 rounded-2xl border border-green-800/30 overflow-hidden">
              {MATERIAL_SPOTS.map((spot, i) => (
                <motion.button
                  key={spot.name}
                  onClick={() => startGathering(spot, 'materials')}
                  disabled={gathering !== null || gameState.currentStamina < 5}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 disabled:opacity-40"
                  style={spot.position}
                >
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="bg-green-800/60 backdrop-blur-sm rounded-full p-3 border-2 border-green-600/50 shadow-xl"
                  >
                    <span className="text-3xl">{spot.icon}</span>
                  </motion.div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Seasonal Food Guide */}
          <div className="mt-4 bg-stone-900/40 rounded-xl p-4">
            <h3 className="text-green-200 font-medium mb-3 text-sm">この季節に見つかる食料</h3>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(PLANT_CATALOG).map(([key, plant]) => {
                const isInSeason = plant.season.includes(gameState.season);
                return (
                  <div 
                    key={key}
                    className={`flex items-center gap-2 p-2 rounded-lg ${isInSeason ? 'bg-green-900/30' : 'bg-stone-800/30 opacity-40'}`}
                  >
                    <span className="text-xl">{plant.icon}</span>
                    <div>
                      <p className={`text-xs font-medium ${isInSeason ? 'text-green-300' : 'text-stone-500'}`}>
                        {plant.name}
                      </p>
                      {isInSeason && plant.canEatRaw && (
                        <p className="text-xs text-green-500">生食可</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Gathering Progress */}
        <AnimatePresence>
          {gathering && !result && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4 pb-safe"
            >
              <div className="bg-gradient-to-br from-green-900 to-stone-800 rounded-3xl p-8 max-w-sm w-full mx-auto border border-green-700/50">
                <div className="text-center">
                  <motion.span 
                    className="text-6xl block"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    {gatheringType === 'food' ? '🌲' : gathering.icon}
                  </motion.span>
                  <p className="text-green-200 mt-4 text-lg">
                    {gatheringType === 'food' ? '季節の食料を探しています...' : `${gathering.name}を${gathering.action}中...`}
                  </p>
                  <motion.div 
                    className="w-full h-1 bg-stone-700 rounded-full mt-4 overflow-hidden"
                  >
                    <motion.div
                      className="h-full bg-green-500"
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 1.3 }}
                    />
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}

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
                className="bg-gradient-to-br from-green-900 to-stone-800 rounded-3xl w-full max-w-md border-2 border-green-700/50 flex flex-col"
                style={{ maxHeight: '70vh' }}
              >
                {/* Header */}
                <div className="flex-shrink-0 text-center pt-6 px-6">
                  <motion.span 
                    className="text-6xl block"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    ✨
                  </motion.span>
                  <h3 className="text-xl font-bold text-green-100 mt-4">採取完了！</h3>
                </div>

                {/* Scrollable content */}
                <div className="flex-1 overflow-y-auto px-6 pb-4" style={{ minHeight: 0 }}>
                  {Object.keys(result).length > 0 ? (
                    <div className="space-y-2">
                      {Object.entries(result).map(([item, amount]) => {
                        const plant = PLANT_CATALOG[item];
                        const displayName = plant ? plant.name : item;
                        const displayIcon = plant ? plant.icon : '📦';
                        return (
                          <div key={item} className="flex justify-between items-center bg-green-950/50 rounded-xl p-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xl">{displayIcon}</span>
                              <span className="text-green-200">{displayName}</span>
                            </div>
                            <span className="text-green-400 font-bold">+{amount}</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-stone-400 text-center">何も見つかりませんでした...</p>
                  )}
                </div>

                {/* Fixed button at bottom */}
                <div className="flex-shrink-0 px-6 pb-6 pt-4 border-t border-green-700/30">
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

      <MiniMapNavigation currentPage="Forest" />
    </div>
  );
}

export default function Forest() {
  return (
    <GameProvider>
      <ForestContent />
    </GameProvider>
  );
}