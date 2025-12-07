import React, { useState } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import { motion, AnimatePresence } from 'framer-motion';

const WORKER_TYPES = [
  { 
    type: 'hunter', 
    name: 'Hunter', 
    icon: '🏹', 
    description: 'Helps gather meat from hunts',
    bonus: 'Extra meat from successful hunts',
    baseCost: 50,
    color: 'from-amber-700 to-amber-900'
  },
  { 
    type: 'cook', 
    name: 'Cook', 
    icon: '👨‍🍳', 
    description: 'Assists in the kitchen',
    bonus: 'Bonus satisfaction on dishes',
    baseCost: 60,
    color: 'from-orange-700 to-orange-900'
  },
  { 
    type: 'crafter', 
    name: 'Crafter', 
    icon: '⚒️', 
    description: 'Helps with crafting items',
    bonus: 'Chance for extra crafted items',
    baseCost: 40,
    color: 'from-stone-600 to-stone-800'
  }
];

const WORKER_NAMES = [
  'Taro', 'Jiro', 'Saburo', 'Hanako', 'Sakura', 'Yuki', 'Hana', 'Sora', 
  'Kaze', 'Mizu', 'Tsuki', 'Hoshi', 'Mori', 'Kawa', 'Yama'
];

function WorkersContent() {
  const { gameState, hireWorker, addWorkerExp, addMoney } = useGame();
  const [showHire, setShowHire] = useState(false);
  const [selectedType, setSelectedType] = useState(null);

  const getHireCost = (type) => {
    const typeInfo = WORKER_TYPES.find(w => w.type === type);
    const currentCount = gameState.workers.filter(w => w.type === type).length;
    return typeInfo.baseCost * (currentCount + 1);
  };

  const handleHire = (type) => {
    const cost = getHireCost(type);
    if (gameState.money < cost) return;
    
    addMoney(-cost);
    const randomName = WORKER_NAMES[Math.floor(Math.random() * WORKER_NAMES.length)];
    hireWorker(type, randomName);
    setShowHire(false);
    setSelectedType(null);
  };

  const getWorkersByType = (type) => gameState.workers.filter(w => w.type === type);

  const getExpToNextLevel = (worker) => {
    const nextLevelExp = worker.level * 100;
    return nextLevelExp - worker.exp;
  };

  const trainWorker = (workerId) => {
    if (gameState.money < 10) return;
    addMoney(-10);
    addWorkerExp(workerId, 25);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-950 via-stone-900 to-stone-900 p-4">
      <div className="max-w-lg mx-auto space-y-4">
        <BackButton />
        <ResourceBar />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-teal-900/40 to-stone-800/40 rounded-3xl p-6 border border-teal-800/30"
        >
          <div className="text-center mb-6">
            <span className="text-5xl">👥</span>
            <h1 className="text-2xl font-bold text-teal-100 mt-2">Worker Management</h1>
            <p className="text-teal-300/60 text-sm">
              {gameState.workers.length} workers employed
            </p>
          </div>

          <ActionButton 
            onClick={() => setShowHire(true)} 
            variant="primary" 
            className="w-full mb-6"
            icon="➕"
          >
            Hire New Worker
          </ActionButton>

          {/* Workers by category */}
          {WORKER_TYPES.map(typeInfo => {
            const workers = getWorkersByType(typeInfo.type);
            return (
              <div key={typeInfo.type} className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">{typeInfo.icon}</span>
                  <h3 className="text-teal-200 font-medium">{typeInfo.name}s ({workers.length})</h3>
                </div>
                
                {workers.length > 0 ? (
                  <div className="space-y-2">
                    {workers.map((worker, i) => (
                      <motion.div
                        key={worker.id}
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className={`bg-gradient-to-r ${typeInfo.color} rounded-xl p-4 border border-white/10`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-white font-medium">{worker.name}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-white/70 text-sm">Lv.{worker.level}</span>
                              <div className="w-20 h-1.5 bg-black/30 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-white/70"
                                  style={{ width: `${(worker.exp % 100)}%` }}
                                />
                              </div>
                            </div>
                          </div>
                          <ActionButton
                            onClick={() => trainWorker(worker.id)}
                            disabled={gameState.money < 10 || worker.level >= 10}
                            variant="secondary"
                            size="sm"
                          >
                            Train 🐚10
                          </ActionButton>
                        </div>
                        {worker.level < 10 && (
                          <p className="text-white/50 text-xs mt-2">
                            {getExpToNextLevel(worker)} EXP to next level
                          </p>
                        )}
                        {worker.level >= 10 && (
                          <p className="text-amber-300 text-xs mt-2">⭐ MAX LEVEL</p>
                        )}
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p className="text-stone-500 text-sm">No {typeInfo.name.toLowerCase()}s hired yet</p>
                )}
              </div>
            );
          })}
        </motion.div>

        {/* Hire modal */}
        <AnimatePresence>
          {showHire && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
              onClick={() => { setShowHire(false); setSelectedType(null); }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={e => e.stopPropagation()}
                className="bg-gradient-to-br from-teal-900 to-stone-800 rounded-3xl p-6 max-w-sm w-full border border-teal-700/50"
              >
                <h3 className="text-xl font-bold text-teal-100 text-center mb-4">Hire Worker</h3>
                
                <div className="space-y-3">
                  {WORKER_TYPES.map(typeInfo => {
                    const cost = getHireCost(typeInfo.type);
                    const canAfford = gameState.money >= cost;
                    
                    return (
                      <button
                        key={typeInfo.type}
                        onClick={() => setSelectedType(typeInfo)}
                        className={`w-full p-4 rounded-xl border transition-all text-left ${
                          selectedType?.type === typeInfo.type
                            ? 'bg-teal-800/60 border-teal-500'
                            : 'bg-stone-800/60 border-stone-700/50 hover:bg-stone-700/60'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{typeInfo.icon}</span>
                          <div>
                            <p className="text-stone-200 font-medium">{typeInfo.name}</p>
                            <p className="text-stone-400 text-sm">{typeInfo.description}</p>
                            <p className={`text-sm mt-1 ${canAfford ? 'text-green-400' : 'text-red-400'}`}>
                              Cost: 🐚 {cost}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedType && (
                  <div className="mt-4 p-3 bg-teal-950/50 rounded-xl">
                    <p className="text-teal-300 text-sm">
                      <span className="font-medium">Bonus:</span> {selectedType.bonus}
                    </p>
                  </div>
                )}

                <div className="mt-6 flex gap-3">
                  <ActionButton 
                    onClick={() => { setShowHire(false); setSelectedType(null); }} 
                    variant="secondary"
                    className="flex-1"
                  >
                    Cancel
                  </ActionButton>
                  <ActionButton 
                    onClick={() => handleHire(selectedType?.type)}
                    disabled={!selectedType || gameState.money < getHireCost(selectedType?.type)}
                    variant="success"
                    className="flex-1"
                  >
                    Hire
                  </ActionButton>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function Workers() {
  return (
    <GameProvider>
      <WorkersContent />
    </GameProvider>
  );
}