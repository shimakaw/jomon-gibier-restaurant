import React, { useState, useEffect } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import { motion, AnimatePresence } from 'framer-motion';

const ANIMALS = [
  { 
    id: 'rabbit', 
    name: 'Rabbit', 
    icon: '🐇', 
    difficulty: 30, 
    requires: 'smallHunting',
    rewards: { meat: 2, skin: 1 }
  },
  { 
    id: 'bird', 
    name: 'Pheasant', 
    icon: '🐦', 
    difficulty: 40, 
    requires: 'smallHunting',
    rewards: { meat: 1 }
  },
  { 
    id: 'boar', 
    name: 'Wild Boar', 
    icon: '🐗', 
    difficulty: 60, 
    requires: 'bigHunting',
    rewards: { meat: 5, skin: 2, fat: 2 }
  },
  { 
    id: 'deer', 
    name: 'Deer', 
    icon: '🦌', 
    difficulty: 70, 
    requires: 'bigHunting',
    rewards: { meat: 8, bones: 4, skin: 3, sinew: 2, fat: 2, antlers: 1 },
    special: true
  }
];

function HuntingContent() {
  const { gameState, addInventory, incrementHunts, unlockDeerPart, SEASONS } = useGame();
  const [hunting, setHunting] = useState(null);
  const [huntPhase, setHuntPhase] = useState(null); // 'tracking', 'aiming', 'result'
  const [aimPosition, setAimPosition] = useState(50);
  const [targetZone, setTargetZone] = useState({ start: 40, end: 60 });
  const [result, setResult] = useState(null);
  const season = SEASONS[gameState.season];

  const canHunt = (animal) => {
    return gameState.unlockedTechs.includes(animal.requires);
  };

  const startHunt = (animal) => {
    setHunting(animal);
    setHuntPhase('tracking');
    setResult(null);
    
    // Random target zone
    const zoneStart = Math.random() * 60 + 10;
    setTargetZone({ start: zoneStart, end: zoneStart + 20 });
    setAimPosition(50);

    setTimeout(() => setHuntPhase('aiming'), 2000);
  };

  useEffect(() => {
    if (huntPhase === 'aiming') {
      const interval = setInterval(() => {
        setAimPosition(p => {
          const newPos = p + (Math.random() - 0.5) * 30;
          return Math.max(0, Math.min(100, newPos));
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [huntPhase]);

  const takeShot = () => {
    setHuntPhase('result');
    const inZone = aimPosition >= targetZone.start && aimPosition <= targetZone.end;
    const critical = aimPosition >= targetZone.start + 7 && aimPosition <= targetZone.end - 7;
    
    let success = false;
    let rewards = {};
    
    if (inZone) {
      const baseChance = 100 - hunting.difficulty;
      const bonus = season.bonus === 'hunting' ? 15 : 0;
      const roll = Math.random() * 100;
      success = roll < (baseChance + bonus + (critical ? 20 : 0));
    }

    if (success) {
      rewards = { ...hunting.rewards };
      if (critical) {
        Object.keys(rewards).forEach(k => rewards[k] = Math.floor(rewards[k] * 1.5));
      }
      Object.entries(rewards).forEach(([item, amount]) => addInventory(item, amount));
      incrementHunts();
      
      if (hunting.special) {
        const parts = ['loin', 'shoulder', 'leg', 'ribs', 'neck', 'liver', 'heart'];
        const randomPart = parts[Math.floor(Math.random() * parts.length)];
        if (!gameState.unlockedDeerParts.includes(randomPart)) {
          unlockDeerPart(randomPart);
          rewards.newPart = randomPart;
        }
      }
    }

    setResult({ success, critical: success && critical, rewards });
  };

  const closeResult = () => {
    setHunting(null);
    setHuntPhase(null);
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-950 via-stone-900 to-stone-900 p-4">
      <div className="max-w-lg mx-auto space-y-4">
        <BackButton />
        <ResourceBar />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-amber-900/40 to-stone-800/40 rounded-3xl p-6 border border-amber-800/30"
        >
          <div className="text-center mb-6">
            <span className="text-5xl">🏹</span>
            <h1 className="text-2xl font-bold text-amber-100 mt-2">Hunting Grounds</h1>
            <p className="text-amber-300/60 text-sm">Track and hunt wild game</p>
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
                          <span className="text-stone-500 text-xs">Difficulty</span>
                        </div>
                        <p className="text-stone-500 text-xs mt-1">
                          Rewards: {Object.entries(animal.rewards).map(([k,v]) => `${v} ${k}`).join(', ')}
                        </p>
                      </div>
                    </div>
                    <ActionButton
                      onClick={() => startHunt(animal)}
                      disabled={!unlocked || hunting !== null}
                      variant="primary"
                      size="sm"
                    >
                      Hunt
                    </ActionButton>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Hunting Mini-game */}
        <AnimatePresence>
          {hunting && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            >
              <div className="bg-gradient-to-br from-amber-900 to-stone-800 rounded-3xl p-6 max-w-sm w-full border border-amber-700/50">
                {huntPhase === 'tracking' && (
                  <div className="text-center">
                    <motion.span 
                      className="text-6xl block"
                      animate={{ x: [-20, 20, -20] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      {hunting.icon}
                    </motion.span>
                    <p className="text-amber-200 mt-4 text-lg">Tracking {hunting.name}...</p>
                    <motion.div 
                      className="w-full h-1 bg-stone-700 rounded-full mt-4 overflow-hidden"
                    >
                      <motion.div
                        className="h-full bg-amber-500"
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 2 }}
                      />
                    </motion.div>
                  </div>
                )}

                {huntPhase === 'aiming' && (
                  <div className="text-center">
                    <p className="text-amber-200 mb-4">Aim carefully!</p>
                    <div className="relative h-16 bg-stone-700 rounded-xl overflow-hidden">
                      {/* Target zone */}
                      <div 
                        className="absolute top-0 bottom-0 bg-green-600/40"
                        style={{ 
                          left: `${targetZone.start}%`, 
                          width: `${targetZone.end - targetZone.start}%` 
                        }}
                      />
                      {/* Center of target */}
                      <div 
                        className="absolute top-0 bottom-0 w-1 bg-green-400"
                        style={{ left: `${(targetZone.start + targetZone.end) / 2}%` }}
                      />
                      {/* Aim cursor */}
                      <motion.div
                        className="absolute top-0 bottom-0 w-2 bg-red-500 rounded"
                        style={{ left: `${aimPosition}%` }}
                      />
                    </div>
                    <div className="mt-4">
                      <ActionButton onClick={takeShot} variant="danger" className="w-full">
                        🎯 SHOOT!
                      </ActionButton>
                    </div>
                  </div>
                )}

                {huntPhase === 'result' && result && (
                  <div className="text-center">
                    {result.success ? (
                      <>
                        <motion.span 
                          className="text-6xl block"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                        >
                          {result.critical ? '🎯' : '✅'}
                        </motion.span>
                        <p className="text-green-400 text-xl font-bold mt-4">
                          {result.critical ? 'CRITICAL HIT!' : 'Hunt Successful!'}
                        </p>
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
                              <p className="text-amber-400 font-bold">🆕 New deer part discovered!</p>
                              <p className="text-amber-200 capitalize">{result.rewards.newPart}</p>
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="text-6xl block">💨</span>
                        <p className="text-red-400 text-xl font-bold mt-4">The prey escaped!</p>
                        <p className="text-stone-400 mt-2">Better luck next time...</p>
                      </>
                    )}
                    <ActionButton onClick={closeResult} variant="secondary" className="w-full mt-6">
                      Continue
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