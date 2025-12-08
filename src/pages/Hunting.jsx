import React, { useState, useEffect } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import StaminaBar from '@/components/game/StaminaBar';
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
  const { gameState, addInventory, incrementHunts, unlockDeerPart, incrementTrapsPlaced, increaseTrapWorkerSkill, consumeStamina, SEASONS } = useGame();
  const [hunting, setHunting] = useState(null);
  const [huntMode, setHuntMode] = useState(null); // 'manual' or 'worker'
  const [result, setResult] = useState(null);
  const season = SEASONS[gameState.season];

  // Calculate trap skill from experience
  const calculateTrapSkill = () => {
    return gameState.forestVisits * 0.05 +
           gameState.trapsPlaced * 0.1 +
           gameState.animalsButchered * 0.1 +
           gameState.toolsCrafted * 0.05;
  };

  // Calculate trap hunting success chance
  const calculateTrapChance = (mode) => {
    const baseChance = 0.05;
    const trapSkill = calculateTrapSkill();
    const skillBonus = trapSkill * 0.03;
    const workerBonus = gameState.trapWorkerSkill * 0.02;
    
    let totalChance;
    if (mode === 'manual') {
      totalChance = baseChance + skillBonus;
    } else {
      totalChance = baseChance + skillBonus + workerBonus;
    }
    
    return {
      baseChance,
      trapSkill,
      skillBonus,
      workerBonus,
      totalChance: Math.max(0, Math.min(totalChance, 0.95))
    };
  };

  const canHunt = (animal) => {
    return gameState.unlockedTechs.includes(animal.requires);
  };

  const startHunt = (animal, mode) => {
    if (gameState.currentStamina < 15) return;
    
    setHunting(animal);
    setHuntMode(mode);
    setResult(null);
    
    // Consume stamina and increment traps placed
    consumeStamina(15);
    incrementTrapsPlaced();
    
    // Calculate success based on probability
    setTimeout(() => {
      executeHunt(animal, mode);
    }, 2000);
  };

  const executeHunt = (animal, mode) => {
    const chances = calculateTrapChance(mode);
    
    // Roll for success
    const roll = Math.random();
    const success = roll < chances.totalChance;
    
    let rewards = {};
    let skillGained = false;
    
    if (success) {
      rewards = { ...animal.rewards };
      Object.entries(rewards).forEach(([item, amount]) => addInventory(item, amount));
      incrementHunts();
      skillGained = true;
      
      // Increase worker skill if worker mode
      if (mode === 'worker') {
        const trapSkill = calculateTrapSkill();
        const workerGain = 0.05 + trapSkill * 0.01;
        increaseTrapWorkerSkill(workerGain);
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
      // Small skill gain on failure (experience from observation)
      if (mode === 'worker') {
        const trapSkill = calculateTrapSkill();
        const workerGain = 0.02 + trapSkill * 0.005;
        increaseTrapWorkerSkill(workerGain);
      }
      skillGained = true;
    }

    setResult({ success, rewards, chances, mode, skillGained });
  };

  const closeResult = () => {
    setHunting(null);
    setHuntMode(null);
    setResult(null);
  };

  const hasHunters = gameState.workers.filter(w => w.type === 'hunter').length > 0;
  const trapSkill = calculateTrapSkill();
  const canAutoHunt = gameState.trapWorkerSkill >= 10 && trapSkill >= 8;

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
            <span className="text-5xl">🪤</span>
            <h1 className="text-2xl font-bold text-amber-100 mt-2">罠猟</h1>
            <p className="text-amber-300/80 text-sm">森での経験を活かして、動物を生け捕りにします</p>
          </div>

          {/* Experience display */}
          <div className="bg-stone-800/60 rounded-xl p-4 mb-4">
            <h3 className="text-stone-300 text-sm font-medium mb-3">経験値</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-stone-900/50 rounded-lg p-2">
                <p className="text-stone-400">森に入った回数</p>
                <p className="text-green-400 font-bold">{gameState.forestVisits}</p>
              </div>
              <div className="bg-stone-900/50 rounded-lg p-2">
                <p className="text-stone-400">罠を仕掛けた回数</p>
                <p className="text-green-400 font-bold">{gameState.trapsPlaced}</p>
              </div>
              <div className="bg-stone-900/50 rounded-lg p-2">
                <p className="text-stone-400">解体の経験</p>
                <p className="text-green-400 font-bold">{gameState.animalsButchered}</p>
              </div>
              <div className="bg-stone-900/50 rounded-lg p-2">
                <p className="text-stone-400">道具作成</p>
                <p className="text-green-400 font-bold">{gameState.toolsCrafted}</p>
              </div>
            </div>
            <div className="mt-3 bg-amber-900/30 rounded-lg p-3 border border-amber-700/30">
              <div className="flex items-center justify-between">
                <span className="text-amber-200 text-sm">罠の腕前</span>
                <span className="text-amber-400 font-bold">{trapSkill.toFixed(1)}</span>
              </div>
              {hasHunters && (
                <div className="flex items-center justify-between mt-2">
                  <span className="text-teal-200 text-sm">狩人の腕前</span>
                  <span className="text-teal-400 font-bold">{gameState.trapWorkerSkill.toFixed(1)}</span>
                </div>
              )}
            </div>
            <p className="text-stone-500 text-xs mt-3 text-center">
              森に入った回数・罠を仕掛けた回数・解体の経験が罠の成功率に影響します
            </p>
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
                          <p className="text-green-400">自分で罠: {Math.round(calculateTrapChance('manual').totalChance * 100)}%</p>
                          {hasHunters && (
                            <p className="text-teal-400">狩人の罠: {Math.round(calculateTrapChance('worker').totalChance * 100)}%</p>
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
                        罠を仕掛ける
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
                      {canAutoHunt && (
                        <ActionButton
                          onClick={() => startHunt(animal, 'worker')}
                          disabled={!unlocked || hunting !== null}
                          variant="success"
                          size="sm"
                        >
                          🌲 単独で任せる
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
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    🪤
                  </motion.span>
                  <p className="text-amber-200 mt-4 text-lg">
                    {huntMode === 'manual' ? '森に罠を仕掛けています...' : '狩人が罠を仕掛けています...'}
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
                          🪤
                        </motion.span>
                        <p className="text-green-400 text-xl font-bold mt-4">
                          {result.mode === 'manual' ? '罠に動物がかかった！生け捕りに成功した。' : 'バイトの狩人が獲物を生け捕りにして戻ってきた！'}
                        </p>
                        {result.skillGained && (
                          <p className="text-amber-300 text-sm mt-2">
                            {result.mode === 'manual' 
                              ? '森での経験と解体の技術が、少しずつ身についてきた。' 
                              : 'あなたの指導のおかげで、狩人も上達している。'}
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
                        <span className="text-6xl block">🍂</span>
                        <p className="text-red-400 text-xl font-bold mt-4">今日は罠に何もかからなかった。</p>
                        {result.skillGained && (
                          <p className="text-stone-400 text-sm mt-2">足跡やフンを観察したことで、少しだけ勘が良くなった。</p>
                        )}
                        
                        {/* Show probability breakdown for failure */}
                        <div className="bg-stone-900/50 rounded-xl p-3 mt-4 mb-4">
                          <p className="text-stone-400 text-xs mb-2">
                            罠の腕前 +{Math.round(result.chances.skillBonus * 100)}% {' '}
                            {result.mode === 'worker' && `/ 狩人 +${Math.round(result.chances.workerBonus * 100)}%`}
                          </p>
                          <div className="flex justify-between font-bold">
                            <span className="text-stone-300">成功確率</span>
                            <span className="text-amber-400">{Math.round(result.chances.totalChance * 100)}%</span>
                          </div>
                        </div>
                        
                        <p className="text-stone-500 text-xs mt-2">💡 森に通い、罠を仕掛け、解体経験を積むと成功率が上がります</p>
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