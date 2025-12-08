import React, { useState, useEffect } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import StaminaBar from '@/components/game/StaminaBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import MiniMapNavigation from '@/components/game/MiniMapNavigation';
import TutorialBubble from '@/components/game/TutorialBubble';
import { motion, AnimatePresence } from 'framer-motion';

const ANIMALS = [
  { 
    id: 'rabbit', 
    name: 'ウサギ', 
    icon: '🐇', 
    difficulty: 30,
    alertness: 0.4,
    requires: 'smallHunting',
    rewards: { rawMeat: 2, skin: 1 }
  },
  { 
    id: 'bird', 
    name: 'キジ', 
    icon: '🐦', 
    difficulty: 40,
    alertness: 0.5,
    requires: 'smallHunting',
    rewards: { rawMeat: 1 }
  },
  { 
    id: 'boar', 
    name: 'イノシシ', 
    icon: '🐗', 
    difficulty: 60,
    alertness: 0.6,
    requires: 'bigHunting',
    rewards: { rawMeat: 5, skin: 2, fat: 2 }
  },
  { 
    id: 'deer', 
    name: 'シカ', 
    icon: '🦌', 
    difficulty: 70,
    alertness: 0.7,
    requires: 'bigHunting',
    rewards: { rawMeat: 8, bones: 4, skin: 3, sinew: 2, fat: 2, antlers: 1 },
    special: true
  }
];

function HuntingContent() {
  const { gameState, addInventory, removeInventory, incrementHunts, unlockDeerPart, incrementTrapsPlaced, increaseTrapWorkerSkill, consumeStamina, increaseTrapSkill, increaseTrackingSkill, advanceTutorial, SEASONS } = useGame();
  const [hunting, setHunting] = useState(null);
  const [huntMode, setHuntMode] = useState(null);
  const [useBait, setUseBait] = useState(false);
  const [result, setResult] = useState(null);
  const season = SEASONS[gameState.season];

  useEffect(() => {
    if (gameState.tutorial.step === 4) {
      advanceTutorial();
    }
  }, []);

  // Calculate trap hunting success chance with new mechanics
  const calculateTrapChance = (animal, mode, useBait) => {
    const baseChance = 0.15;
    const animalAlertness = animal.alertness || 0.5;
    
    // Player skills
    const trapSkillBonus = (gameState.trapSkill / 100) * 0.25;
    const trackingSkillBonus = (gameState.trackingSkill / 100) * 0.15;
    const familiarityBonus = (gameState.forestFamiliarity / 100) * 0.10;
    
    // Equipment quality
    const ropeQuality = (gameState.inventory.rope || 0) > 0 ? 0.05 : 0;
    const trapQuality = (gameState.inventory.trap || 0) > 0 ? 0.08 : 0;
    
    // Bait modifier
    const baitBonus = useBait && (gameState.inventory.rawMeat || 0) > 0 ? 0.12 : 0;
    
    // Worker contribution
    const workerBonus = mode === 'worker' ? (gameState.trapWorkerSkill / 100) * 0.10 : 0;
    
    // Calculate total
    let totalChance = baseChance + trapSkillBonus + trackingSkillBonus + familiarityBonus + 
                      ropeQuality + trapQuality + baitBonus + workerBonus - animalAlertness;
    
    return {
      baseChance,
      animalAlertness,
      trapSkillBonus,
      trackingSkillBonus,
      familiarityBonus,
      ropeQuality,
      trapQuality,
      baitBonus,
      workerBonus,
      totalChance: Math.max(0.05, Math.min(totalChance, 0.85))
    };
  };

  const canHunt = (animal) => {
    return gameState.unlockedTechs.includes(animal.requires);
  };

  const startHunt = (animal, mode, withBait) => {
    if (gameState.currentStamina < 15) return;
    
    setHunting(animal);
    setHuntMode(mode);
    setResult(null);
    
    // Consume stamina and increment traps placed
    consumeStamina(15);
    incrementTrapsPlaced();
    
    // Use bait if selected
    if (withBait && gameState.inventory.rawMeat > 0) {
      removeInventory('rawMeat', 1);
    }
    
    // Calculate success based on probability
    setTimeout(() => {
      try {
        executeHunt(animal, mode, withBait);
      } catch (error) {
        console.error('Hunt execution error:', error);
        setHunting(null);
        setResult({
          success: false,
          rewards: {},
          chances: calculateTrapChance(animal, mode, withBait),
          mode,
          xpGains: { trapSkill: 0, trackingSkill: 0, workerSkill: 0 },
          error: true
        });
      }
    }, 2000);
  };

  const executeHunt = (animal, mode, withBait) => {
    const chances = calculateTrapChance(animal, mode, withBait);
    
    // Roll for success
    const roll = Math.random();
    const success = roll < chances.totalChance;
    
    let rewards = {};
    let xpGains = { trapSkill: 0, trackingSkill: 0, workerSkill: 0 };
    
    if (success) {
      rewards = { ...animal.rewards };
      Object.entries(rewards).forEach(([item, amount]) => addInventory(item, amount));
      incrementHunts();
      
      // XP gains for success
      if (mode === 'manual') {
        const trapXP = 3 + Math.floor(animal.difficulty / 20);
        const trackingXP = 2 + Math.floor(animal.difficulty / 30);
        increaseTrapSkill(trapXP);
        increaseTrackingSkill(trackingXP);
        xpGains = { trapSkill: trapXP, trackingSkill: trackingXP, workerSkill: 0 };
      } else {
        const workerXP = 2 + Math.floor(animal.difficulty / 30);
        increaseTrapWorkerSkill(workerXP);
        xpGains = { trapSkill: 0, trackingSkill: 0, workerSkill: workerXP };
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
      // Small XP gain on failure
      if (mode === 'manual') {
        increaseTrapSkill(1);
        increaseTrackingSkill(0.5);
        xpGains = { trapSkill: 1, trackingSkill: 0.5, workerSkill: 0 };
      } else {
        increaseTrapWorkerSkill(1);
        xpGains = { trapSkill: 0, trackingSkill: 0, workerSkill: 1 };
      }
    }

    // Tutorial progression
    if (gameState.tutorial.step === 5 && success) {
      advanceTutorial();
    }

    // Always clear hunting state and set result
    setHunting(null);
    setResult({ success, rewards, chances, mode, xpGains });
  };

  const closeResult = () => {
    setHunting(null);
    setHuntMode(null);
    setResult(null);
  };

  const hasHunters = gameState.workers.filter(w => w.type === 'hunter').length > 0;
  const canAutoHunt = gameState.trapWorkerSkill >= 50;

  return (
    <div className="min-h-screen relative overflow-hidden p-4 pb-24">
      <TutorialBubble 
        step={gameState.tutorial.step} 
        onNext={advanceTutorial} 
        show={gameState.tutorial.step === 6} 
      />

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
        <StaminaBar />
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

          {/* Skills display */}
          <div className="bg-stone-800/60 rounded-xl p-4 mb-4">
            <h3 className="text-stone-300 text-sm font-medium mb-3">罠猟スキル</h3>
            <div className="space-y-2">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-amber-200 text-xs">罠の技術</span>
                  <span className="text-amber-400 text-xs font-bold">{gameState.trapSkill.toFixed(1)}/100</span>
                </div>
                <div className="w-full bg-stone-700 rounded-full h-2">
                  <div className="bg-amber-500 h-full rounded-full transition-all" style={{ width: `${gameState.trapSkill}%` }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-green-200 text-xs">追跡の技術</span>
                  <span className="text-green-400 text-xs font-bold">{gameState.trackingSkill.toFixed(1)}/100</span>
                </div>
                <div className="w-full bg-stone-700 rounded-full h-2">
                  <div className="bg-green-500 h-full rounded-full transition-all" style={{ width: `${gameState.trackingSkill}%` }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-teal-200 text-xs">森への慣れ</span>
                  <span className="text-teal-400 text-xs font-bold">{gameState.forestFamiliarity.toFixed(1)}/100</span>
                </div>
                <div className="w-full bg-stone-700 rounded-full h-2">
                  <div className="bg-teal-500 h-full rounded-full transition-all" style={{ width: `${gameState.forestFamiliarity}%` }} />
                </div>
              </div>
              {hasHunters && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-indigo-200 text-xs">狩人の腕前</span>
                    <span className="text-indigo-400 text-xs font-bold">{gameState.trapWorkerSkill.toFixed(1)}/100</span>
                  </div>
                  <div className="w-full bg-stone-700 rounded-full h-2">
                    <div className="bg-indigo-500 h-full rounded-full transition-all" style={{ width: `${gameState.trapWorkerSkill}%` }} />
                  </div>
                </div>
              )}
            </div>
            <p className="text-stone-500 text-xs mt-3 text-center">
              各スキルが罠の成功率に影響します
            </p>
          </div>

          {/* Bait option */}
          <div className="bg-stone-800/60 rounded-xl p-3 mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">🥩</span>
              <div>
                <p className="text-stone-300 text-sm font-medium">餌を使う</p>
                <p className="text-stone-500 text-xs">肉 x1 (+12%)</p>
              </div>
            </div>
            <button
              onClick={() => setUseBait(!useBait)}
              disabled={(gameState.inventory.rawMeat || 0) < 1}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                useBait 
                  ? 'bg-green-700 text-green-100' 
                  : 'bg-stone-700 text-stone-400 hover:bg-stone-600'
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              {useBait ? '使用中' : '使う'}
            </button>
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
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-red-400 text-xs">警戒度: {Math.round(animal.alertness * 100)}%</span>
                        </div>
                        <div className="mt-2 text-xs space-y-1">
                          <p className="text-green-400">自分: {Math.round(calculateTrapChance(animal, 'manual', useBait).totalChance * 100)}%</p>
                          {hasHunters && (
                            <p className="text-teal-400">狩人: {Math.round(calculateTrapChance(animal, 'worker', useBait).totalChance * 100)}%</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <ActionButton
                        onClick={() => startHunt(animal, 'manual', useBait)}
                        disabled={!unlocked || hunting !== null}
                        variant="primary"
                        size="sm"
                      >
                        罠を仕掛ける
                      </ActionButton>
                      {hasHunters && (
                        <ActionButton
                          onClick={() => startHunt(animal, 'worker', useBait)}
                          disabled={!unlocked || hunting !== null}
                          variant="secondary"
                          size="sm"
                        >
                          狩人に任せる
                        </ActionButton>
                      )}
                      {canAutoHunt && (
                        <ActionButton
                          onClick={() => startHunt(animal, 'worker', false)}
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
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4 pb-safe"
            >
              <div className="bg-gradient-to-br from-amber-900 to-stone-800 rounded-3xl p-8 max-w-sm w-full mx-auto border border-amber-700/50">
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
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4"
              onClick={closeResult}
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-gradient-to-br from-amber-900 to-stone-800 rounded-3xl w-full max-w-md border-2 border-amber-700/50 flex flex-col"
                style={{ maxHeight: '70vh' }}
              >
                {/* Header */}
                <div className="flex-shrink-0 text-center pt-6 px-6">
                  <motion.span 
                    className="text-6xl block"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    {result.success ? '🪤' : (result.error ? '⚠️' : '🍂')}
                  </motion.span>
                  <h3 className="text-xl font-bold text-amber-100 mt-4">
                    {result.success 
                      ? (result.mode === 'manual' ? '罠に動物がかかった！' : 'バイトの狩人が獲物を捕獲！') 
                      : (result.error ? '罠の結果を取得できませんでした' : '今日は罠に何もかからなかった')}
                  </h3>
                </div>

                {/* Scrollable content */}
                <div className="flex-1 overflow-y-auto px-6 pb-4" style={{ minHeight: 0 }}>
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
                        {result.xpGains && (
                          <div className="mt-2 space-y-1">
                            {result.xpGains.trapSkill > 0 && (
                              <p className="text-amber-300 text-xs">🪤 罠の技術 +{result.xpGains.trapSkill.toFixed(1)}</p>
                            )}
                            {result.xpGains.trackingSkill > 0 && (
                              <p className="text-green-300 text-xs">👣 追跡の技術 +{result.xpGains.trackingSkill.toFixed(1)}</p>
                            )}
                            {result.xpGains.workerSkill > 0 && (
                              <p className="text-indigo-300 text-xs">👤 狩人の経験 +{result.xpGains.workerSkill.toFixed(1)}</p>
                            )}
                          </div>
                        )}

                        {/* Show probability breakdown */}
                        <div className="bg-stone-900/50 rounded-xl p-3 mt-4 mb-4 text-xs space-y-1">
                         <div className="flex justify-between">
                           <span className="text-stone-400">基本確率</span>
                           <span className="text-green-400">+{Math.round(result.chances.baseChance * 100)}%</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-stone-400">罠の技術</span>
                           <span className="text-green-400">+{Math.round(result.chances.trapSkillBonus * 100)}%</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-stone-400">追跡の技術</span>
                           <span className="text-green-400">+{Math.round(result.chances.trackingSkillBonus * 100)}%</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-stone-400">森への慣れ</span>
                           <span className="text-green-400">+{Math.round(result.chances.familiarityBonus * 100)}%</span>
                         </div>
                         {result.chances.baitBonus > 0 && (
                           <div className="flex justify-between">
                             <span className="text-stone-400">餌</span>
                             <span className="text-green-400">+{Math.round(result.chances.baitBonus * 100)}%</span>
                           </div>
                         )}
                         {result.mode === 'worker' && (
                           <div className="flex justify-between">
                             <span className="text-stone-400">狩人の腕前</span>
                             <span className="text-green-400">+{Math.round(result.chances.workerBonus * 100)}%</span>
                           </div>
                         )}
                         <div className="flex justify-between">
                           <span className="text-stone-400">動物の警戒</span>
                           <span className="text-red-400">-{Math.round(result.chances.animalAlertness * 100)}%</span>
                         </div>
                         <div className="border-t border-stone-700 pt-1 mt-1 flex justify-between font-bold">
                           <span className="text-stone-300">合計</span>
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
                        <span className="text-6xl block">{result.error ? '⚠️' : '🍂'}</span>
                        <p className="text-red-400 text-xl font-bold mt-4">
                          {result.error ? '罠の結果を取得できませんでした。もう一度試してください。' : '今日は罠に何もかからなかった。'}
                        </p>
                        {result.xpGains && (
                          <div className="mt-2 space-y-1">
                            <p className="text-stone-400 text-sm">足跡やフンを観察して経験を積んだ。</p>
                            {result.xpGains.trapSkill > 0 && (
                              <p className="text-amber-300 text-xs">🪤 罠の技術 +{result.xpGains.trapSkill.toFixed(1)}</p>
                            )}
                            {result.xpGains.trackingSkill > 0 && (
                              <p className="text-green-300 text-xs">👣 追跡の技術 +{result.xpGains.trackingSkill.toFixed(1)}</p>
                            )}
                            {result.xpGains.workerSkill > 0 && (
                              <p className="text-indigo-300 text-xs">👤 狩人の経験 +{result.xpGains.workerSkill.toFixed(1)}</p>
                            )}
                          </div>
                        )}
                        
                        {/* Show probability breakdown for failure */}
                        <div className="bg-stone-900/50 rounded-xl p-3 mt-4 mb-4 text-xs space-y-1">
                         <div className="flex justify-between">
                           <span className="text-stone-400">罠の技術</span>
                           <span className="text-green-400">+{Math.round(result.chances.trapSkillBonus * 100)}%</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-stone-400">追跡の技術</span>
                           <span className="text-green-400">+{Math.round(result.chances.trackingSkillBonus * 100)}%</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-stone-400">動物の警戒</span>
                           <span className="text-red-400">-{Math.round(result.chances.animalAlertness * 100)}%</span>
                         </div>
                         <div className="border-t border-stone-700 pt-1 mt-1 flex justify-between font-bold">
                           <span className="text-stone-300">成功確率</span>
                           <span className="text-amber-400">{Math.round(result.chances.totalChance * 100)}%</span>
                         </div>
                        </div>

                        <p className="text-stone-500 text-xs mt-2">💡 スキルを上げ、装備を整え、餌を使うと成功率が上がります</p>
                      </>
                    )}
                  </div>
                )}
                </div>

                {/* Fixed button at bottom */}
                <div className="flex-shrink-0 px-6 pb-6 pt-4 border-t border-amber-700/30">
                  <div className="flex justify-center">
                    <ActionButton onClick={closeResult} variant="primary" size="lg" className="min-w-[200px]">
                      続ける
                    </ActionButton>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <MiniMapNavigation currentPage="Hunting" />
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