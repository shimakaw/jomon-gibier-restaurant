import React, { useState, useEffect } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import { motion, AnimatePresence } from 'framer-motion';

const ANIMALS = [
  { 
    id: 'rabbit', 
    name: 'ウサギ', 
    icon: '🐇', 
    difficulty: 30, 
    requires: 'smallHunting',
    rewards: { meat: 2, skin: 1 }
  },
  { 
    id: 'bird', 
    name: 'キジ', 
    icon: '🐦', 
    difficulty: 40, 
    requires: 'smallHunting',
    rewards: { meat: 1 }
  },
  { 
    id: 'boar', 
    name: 'イノシシ', 
    icon: '🐗', 
    difficulty: 60, 
    requires: 'bigHunting',
    rewards: { meat: 5, skin: 2, fat: 2 }
  },
  { 
    id: 'deer', 
    name: 'シカ', 
    icon: '🦌', 
    difficulty: 70, 
    requires: 'bigHunting',
    rewards: { meat: 8, bones: 4, skin: 3, sinew: 2, fat: 2, antlers: 1 },
    special: true
  }
];

function HuntingContent() {
  const { gameState, addInventory, incrementHunts, unlockDeerPart, increaseHuntingSkill, increaseTrapLevel, addWorkerExp, SEASONS } = useGame();
  const [hunting, setHunting] = useState(null);
  const [huntMode, setHuntMode] = useState(null); // 'manual' or 'worker'
  const [result, setResult] = useState(null);
  const season = SEASONS[gameState.season];

  // Calculate hunting success chance
  const calculateHuntingChance = (mode) => {
    const baseChance = 0.05;
    const trapBonus = gameState.trapLevel * 0.03;
    const playerBonus = gameState.huntingSkill * 0.02;
    
    // Get total hunter level from all hunter workers
    const totalHunterLevel = gameState.workers
      .filter(w => w.type === 'hunter')
      .reduce((sum, w) => sum + w.level, 0);
    const workerBonus = totalHunterLevel * 0.02;
    
    let totalChance;
    if (mode === 'manual') {
      totalChance = baseChance + trapBonus + playerBonus;
    } else {
      totalChance = baseChance + trapBonus + workerBonus;
    }
    
    return {
      baseChance,
      trapBonus,
      playerBonus,
      workerBonus,
      totalChance: Math.max(0, Math.min(totalChance, 0.95)) // Clamp between 0 and 95%
    };
  };

  const canHunt = (animal) => {
    return gameState.unlockedTechs.includes(animal.requires);
  };

  const startHunt = (animal, mode) => {
    setHunting(animal);
    setHuntMode(mode);
    setResult(null);
    
    // Calculate success based on probability
    setTimeout(() => {
      executeHunt(animal, mode);
    }, 1500);
  };

  const executeHunt = (animal, mode) => {
    const chances = calculateHuntingChance(mode);
    
    // Roll for success
    const roll = Math.random();
    const success = roll < chances.totalChance;
    
    let rewards = {};
    let skillGained = false;
    
    if (success) {
      rewards = { ...animal.rewards };
      Object.entries(rewards).forEach(([item, amount]) => addInventory(item, amount));
      incrementHunts();
      
      // Increase skills on successful hunt
      if (mode === 'manual') {
        increaseHuntingSkill();
        skillGained = true;
      } else {
        // Increase hunter worker exp
        const hunters = gameState.workers.filter(w => w.type === 'hunter');
        if (hunters.length > 0) {
          hunters.forEach(h => addWorkerExp(h.id, 10));
          skillGained = true;
        }
      }
      
      if (animal.special) {
        const parts = ['loin', 'shoulder', 'leg', 'ribs', 'neck', 'liver', 'heart'];
        const randomPart = parts[Math.floor(Math.random() * parts.length)];
        if (!gameState.unlockedDeerParts.includes(randomPart)) {
          unlockDeerPart(randomPart);
          rewards.newPart = randomPart;
        }
      }
    } else {
      // Small skill gain on failure
      if (mode === 'manual') {
        if (Math.random() < 0.5) {
          increaseHuntingSkill();
          skillGained = true;
        }
      } else {
        const hunters = gameState.workers.filter(w => w.type === 'hunter');
        if (hunters.length > 0) {
          hunters.forEach(h => addWorkerExp(h.id, 5));
          skillGained = true;
        }
      }
    }

    setResult({ success, rewards, chances, mode, skillGained });
  };

  const closeResult = () => {
    setHunting(null);
    setHuntMode(null);
    setResult(null);
  };

  const hasHunters = gameState.workers.filter(w => w.type === 'hunter').length > 0;

  return (
    <div className="min-h-screen relative overflow-hidden p-4">
      {/* Hunting Ground Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&q=80" 
          alt="Mountain hunting ground"
          className="w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-red-950/60 via-amber-950/70 to-stone-900/80" />
      </div>

      <div className="max-w-lg mx-auto space-y-4 relative z-10">
        <BackButton />
        <ResourceBar />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-amber-900/85 to-stone-800/85 backdrop-blur-md rounded-3xl p-6 border-2 border-amber-700/50 shadow-2xl"
          style={{
            boxShadow: 'inset 0 -4px 8px rgba(0,0,0,0.4), 0 8px 24px rgba(0,0,0,0.6)'
          }}
        >
          <div className="text-center mb-6">
            <span className="text-5xl">🏹</span>
            <h1 className="text-2xl font-bold text-amber-100 mt-2">狩り</h1>
            <p className="text-amber-300/60 text-sm">ウサギ、イノシシ、シカを追い、タイミングよく捕獲します</p>
          </div>

          {/* Hunting stats display */}
          <div className="bg-stone-800/60 rounded-xl p-4 mb-4">
            <h3 className="text-stone-300 text-sm font-medium mb-3">狩猟ボーナス</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-stone-900/50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-stone-400 text-xs">罠の熟練</span>
                  <span className="text-amber-400 font-bold text-sm">Lv.{gameState.trapLevel}</span>
                </div>
                <p className="text-green-400 text-xs">+{Math.round(gameState.trapLevel * 3)}%</p>
              </div>
              <div className="bg-stone-900/50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-stone-400 text-xs">狩猟経験</span>
                  <span className="text-amber-400 font-bold text-sm">Lv.{gameState.huntingSkill}</span>
                </div>
                <p className="text-green-400 text-xs">+{Math.round(gameState.huntingSkill * 2)}%</p>
              </div>
              <div className="bg-stone-900/50 rounded-lg p-3 col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-stone-400 text-xs">狩人バイト</span>
                  <span className="text-teal-400 font-bold text-sm">
                    {gameState.workers.filter(w => w.type === 'hunter').length > 0 
                      ? `Lv.${gameState.workers.filter(w => w.type === 'hunter').reduce((sum, w) => sum + w.level, 0)}`
                      : 'なし'}
                  </span>
                </div>
                <p className="text-green-400 text-xs">
                  +{Math.round(gameState.workers.filter(w => w.type === 'hunter').reduce((sum, w) => sum + w.level, 0) * 2)}%
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {ANIMALS.map((animal, i) => {
              const unlocked = canHunt(animal);
              return (
                <motion.div
                  key={animal.id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className={`bg-stone-800/60 rounded-2xl p-4 border ${unlocked ? 'border-stone-700/30' : 'border-stone-800/50 opacity-50'}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{animal.icon}</span>
                      <div>
                        <p className="text-stone-200 font-semibold">{animal.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="w-24 h-2 bg-stone-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500"
                              style={{ width: `${animal.difficulty}%` }}
                            />
                          </div>
                          <span className="text-stone-500 text-xs">難易度</span>
                        </div>
                        <p className="text-stone-500 text-xs mt-1">
                          報酬: {Object.entries(animal.rewards).map(([k,v]) => `${v} ${k}`).join(', ')}
                        </p>
                        <div className="mt-2 text-xs space-y-1">
                          <p className="text-green-400">自分: {Math.round(calculateHuntingChance('manual').totalChance * 100)}%</p>
                          {hasHunters && (
                            <p className="text-teal-400">狩人: {Math.round(calculateHuntingChance('worker').totalChance * 100)}%</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <ActionButton
                        onClick={() => startHunt(animal, 'manual')}
                        disabled={!unlocked || hunting !== null}
                        variant="primary"
                        size="sm"
                      >
                        自分で狩る
                      </ActionButton>
                      {hasHunters && (
                        <ActionButton
                          onClick={() => startHunt(animal, 'worker')}
                          disabled={!unlocked || hunting !== null}
                          variant="secondary"
                          size="sm"
                        >
                          狩人に任せる
                        </ActionButton>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Hunting Result */}
        <AnimatePresence>
          {hunting && !result && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            >
              <div className="bg-gradient-to-br from-amber-900 to-stone-800 rounded-3xl p-6 max-w-sm w-full border border-amber-700/50">
                <div className="text-center">
                  <motion.span 
                    className="text-6xl block"
                    animate={{ x: [-20, 20, -20] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    {hunting.icon}
                  </motion.span>
                  <p className="text-amber-200 mt-4 text-lg">
                    {huntMode === 'manual' ? `${hunting.name}を追跡中...` : `狩人が${hunting.name}を追っています...`}
                  </p>
                  <motion.div 
                    className="w-full h-1 bg-stone-700 rounded-full mt-4 overflow-hidden"
                  >
                    <motion.div
                      className="h-full bg-amber-500"
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 1.5 }}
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
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            >
              <div className="bg-gradient-to-br from-amber-900 to-stone-800 rounded-3xl p-6 max-w-sm w-full border border-amber-700/50">
                {result && (
                  <div className="text-center">
                    {result.success ? (
                      <>
                        <motion.span 
                          className="text-6xl block"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                        >
                          ✅
                        </motion.span>
                        <p className="text-green-400 text-xl font-bold mt-4">
                          {result.mode === 'manual' ? '捕獲成功！シカを仕留めた。' : '狩人が獲物を持ち帰った！'}
                        </p>
                        {result.skillGained && (
                          <p className="text-amber-300 text-sm mt-2">
                            {result.mode === 'manual' 
                              ? '経験を積んだことで、狩りの腕前が少し上がった。' 
                              : '狩人の腕も少し上がったようだ。'}
                          </p>
                        )}

                        {/* Show probability breakdown */}
                        <div className="bg-stone-900/50 rounded-xl p-3 mt-4 mb-4">
                          <p className="text-stone-400 text-xs mb-2">
                            罠レベル +{Math.round(result.chances.trapBonus * 100)}% / {' '}
                            {result.mode === 'manual' 
                              ? `狩りの経験 +${Math.round(result.chances.playerBonus * 100)}%` 
                              : `狩人 +${Math.round(result.chances.workerBonus * 100)}%`}
                          </p>
                          <div className="flex justify-between font-bold">
                            <span className="text-stone-300">成功確率</span>
                            <span className="text-amber-400">{Math.round(result.chances.totalChance * 100)}%</span>
                          </div>
                        </div>

                        <div className="mt-4 space-y-2">
                          {Object.entries(result.rewards).map(([item, amount]) => (
                            item !== 'newPart' && (
                              <div key={item} className="flex justify-between bg-green-950/50 rounded-xl p-2">
                                <span className="text-green-200 capitalize">{item}</span>
                                <span className="text-green-400 font-bold">+{amount}</span>
                              </div>
                            )
                          ))}
                          {result.rewards.newPart && (
                            <div className="bg-amber-900/50 rounded-xl p-3 mt-3">
                              <p className="text-amber-400 font-bold">🆕 新しい部位を発見！</p>
                              <p className="text-amber-200 capitalize">{result.rewards.newPart}</p>
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="text-6xl block">💨</span>
                        <p className="text-red-400 text-xl font-bold mt-4">逃げられてしまった…</p>
                        {result.skillGained && (
                          <p className="text-stone-400 text-sm mt-2">失敗も経験になる。</p>
                        )}
                        
                        {/* Show probability breakdown */}
                        <div className="bg-stone-900/50 rounded-xl p-3 mt-4 mb-4">
                          <p className="text-stone-400 text-xs mb-2">
                            罠レベル +{Math.round(result.chances.trapBonus * 100)}% / {' '}
                            {result.mode === 'manual' 
                              ? `狩りの経験 +${Math.round(result.chances.playerBonus * 100)}%` 
                              : `狩人 +${Math.round(result.chances.workerBonus * 100)}%`}
                          </p>
                          <div className="flex justify-between font-bold">
                            <span className="text-stone-300">成功確率</span>
                            <span className="text-amber-400">{Math.round(result.chances.totalChance * 100)}%</span>
                          </div>
                        </div>
                        
                        <p className="text-stone-500 text-xs mt-2">💡 罠や狩猟スキルを上げて成功率を高めよう</p>
                      </>
                    )}
                    <ActionButton onClick={closeResult} variant="secondary" className="w-full mt-6">
                      続ける
                    </ActionButton>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function Hunting() {
  return (
    <GameProvider>
      <HuntingContent />
    </GameProvider>
  );
}