import React, { useState } from 'react';
import { GameProvider, useGame, DEER_PARTS } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import MiniMapNavigation from '@/components/game/MiniMapNavigation';
import { motion, AnimatePresence } from 'framer-motion';

function ButcheringContent() {
  const { gameState, INGREDIENTS, addInventory, removeInventory, hasInventory, unlockDeerPart, incrementAnimalsButchered, checkButcheringSkill } = useGame();
  const [processing, setProcessing] = useState(null);
  const [result, setResult] = useState(null);
  const [showSkillUnlock, setShowSkillUnlock] = useState(false);

  // USING UNIFIED INGREDIENT KEYS
  const BUTCHERING_OPTIONS = [
    { 
      id: 'basic',
      name: '簡易解体',
      description: 'シンプルな部位取り',
      cost: { rawMeat: 5 },
      yields: [
        { item: 'meat_shoulder', chance: 0.6, amount: 1 },
        { item: 'meat_thigh', chance: 0.6, amount: 1 },
        { item: 'bones', chance: 1, amount: 2 }
      ]
    },
    {
      id: 'skilled',
      name: '熟練解体',
      description: '高品質な部位を多く取れる',
      cost: { rawMeat: 8 },
      yields: [
        { item: 'meat_loin', chance: 0.5, amount: 1 },
        { item: 'meat_shoulder', chance: 0.8, amount: 2 },
        { item: 'meat_thigh', chance: 0.8, amount: 2 },
        { item: 'meat_rib', chance: 0.6, amount: 1 },
        { item: 'bones', chance: 1, amount: 3 },
        { item: 'meat_offal', chance: 0.5, amount: 1 }
      ],
      requires: 'stoneKnife'
    },
    {
      id: 'master',
      name: '名人解体',
      description: 'すべての部位を取り出す',
      cost: { rawMeat: 10, bones: 2 },
      yields: [
        { item: 'meat_loin', chance: 0.9, amount: 2 },
        { item: 'meat_shoulder', chance: 0.9, amount: 2 },
        { item: 'meat_thigh', chance: 0.9, amount: 2 },
        { item: 'meat_rib', chance: 0.8, amount: 2 },
        { item: 'meat_offal', chance: 0.8, amount: 1 },
        { item: 'bones', chance: 1, amount: 5 },
        { item: 'fat', chance: 0.7, amount: 2 },
        { item: 'sinew', chance: 0.6, amount: 2 }
      ],
      requires: 'stoneKnife'
    }
  ];

  const canProcess = (option) => {
    if (option.requires && !gameState.unlockedTechs.includes(option.requires)) return false;
    return Object.entries(option.cost).every(([item, amount]) => hasInventory(item, amount));
  };

  const processButcher = (option) => {
    if (!canProcess(option)) return;
    
    setProcessing(option.id);
    
    // Remove cost
    Object.entries(option.cost).forEach(([item, amount]) => removeInventory(item, amount));

    setTimeout(() => {
      const results = [];
      option.yields.forEach(y => {
        if (Math.random() < y.chance) {
          addInventory(y.item, y.amount);
          results.push({ item: y.item, amount: y.amount });
          if (!gameState.unlockedDeerParts.includes(y.item) && DEER_PARTS[y.item]) {
            unlockDeerPart(y.item);
          }
        }
      });
      
      // Track butchering experience
      const prevButchered = gameState.animalsButchered;
      incrementAnimalsButchered();
      checkButcheringSkill();
      
      // Check if skill was just unlocked
      if (!gameState.hasButcheringSkill && prevButchered + 1 >= 3) {
        setTimeout(() => setShowSkillUnlock(true), 500);
      }
      
      setResult(results);
      setProcessing(null);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-950 via-stone-900 to-stone-900 p-4 pb-24">
      <div className="max-w-lg mx-auto space-y-4">
        <BackButton />
        <ResourceBar />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-red-900/40 to-stone-800/40 rounded-3xl p-6 border border-red-800/30"
        >
          <div className="text-center mb-6">
            <span className="text-5xl">🔪</span>
            <h1 className="text-2xl font-bold text-red-100 mt-2">解体</h1>
            <p className="text-red-300/60 text-sm">捕まえた動物を部位ごとに分けます</p>
          </div>

          <div className="bg-stone-800/40 rounded-xl p-3 mb-4">
            <p className="text-stone-400 text-sm text-center">
              現在: <span className="text-red-400 font-bold">{gameState.inventory.rawMeat || 0}</span> 生肉
            </p>
          </div>

          <div className="space-y-3">
            {BUTCHERING_OPTIONS.map((option, i) => {
              const available = canProcess(option);
              const locked = option.requires && !gameState.unlockedTechs.includes(option.requires);
              
              return (
                <motion.div
                  key={option.id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className={`bg-stone-800/60 rounded-2xl p-4 border ${locked ? 'border-stone-800/50 opacity-50' : 'border-stone-700/30'}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-stone-200 font-semibold">{option.name}</p>
                      <p className="text-stone-500 text-sm">{option.description}</p>
                    </div>
                    {locked && <span className="text-stone-500">🔒</span>}
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs text-stone-400 mb-3">
                    <span>必要:</span>
                    {Object.entries(option.cost).map(([item, amount]) => (
                      <span key={item} className={`${hasInventory(item, amount) ? 'text-green-400' : 'text-red-400'}`}>
                        {amount} {item}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-1 mb-3">
                    {option.yields.map(y => {
                      const ingredientData = INGREDIENTS[y.item];
                      const displayName = ingredientData ? ingredientData.nameJP : y.item;
                      return (
                        <span key={y.item} className="text-xs bg-stone-700/50 px-2 py-1 rounded text-stone-300">
                          {displayName} ({Math.round(y.chance * 100)}%)
                        </span>
                      );
                    })}
                  </div>

                  <ActionButton
                    onClick={() => processButcher(option)}
                    disabled={!available || processing !== null || locked}
                    variant="danger"
                    size="sm"
                    className="w-full"
                  >
                    {processing === option.id ? '解体中...' : '解体する'}
                  </ActionButton>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Results popup */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
              onClick={() => setResult(null)}
            >
              <div className="bg-gradient-to-br from-red-900 to-stone-800 rounded-3xl p-6 max-w-sm w-full border border-red-700/50">
                <h3 className="text-xl font-bold text-red-100 text-center mb-4">🔪 解体完了！</h3>
                {result.length > 0 ? (
                  <div className="space-y-2">
                    {result.map((r, i) => {
                      const ingredientData = INGREDIENTS[r.item];
                      const displayName = ingredientData ? ingredientData.nameJP : r.item;
                      const displayIcon = ingredientData ? ingredientData.icon : '📦';
                      return (
                        <div key={i} className="flex items-center justify-between bg-red-950/50 rounded-xl p-3">
                          <span className="text-red-200 flex items-center gap-2">
                            <span>{displayIcon}</span>
                            <span>{displayName}</span>
                          </span>
                          <span className="text-red-400 font-bold">+{r.amount}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-stone-400 text-center">部位が取れませんでした。もう一度お試しください！</p>
                )}
                <p className="text-red-400/50 text-sm text-center mt-4">タップして続ける</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Skill unlock notification */}
        <AnimatePresence>
          {showSkillUnlock && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
              onClick={() => setShowSkillUnlock(false)}
            >
              <motion.div
                initial={{ scale: 0.8, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-gradient-to-br from-amber-900 to-stone-800 rounded-3xl p-8 max-w-sm w-full border-2 border-amber-600/50 text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className="text-6xl mb-4"
                >
                  ✨
                </motion.div>
                <h3 className="text-2xl font-bold text-amber-100 mb-3">新技術習得！</h3>
                <p className="text-amber-200 text-lg mb-2">解体の技術を身につけた！</p>
                <p className="text-stone-300 text-sm">部位ごとに火を通せるようになった。</p>
                <p className="text-stone-500 text-xs mt-6">タップして続ける</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <MiniMapNavigation currentPage="Butchering" />
    </div>
  );
}

export default function Butchering() {
  return (
    <GameProvider>
      <ButcheringContent />
    </GameProvider>
  );
}