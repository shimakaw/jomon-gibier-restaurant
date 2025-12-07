import React, { useState } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import { motion, AnimatePresence } from 'framer-motion';

const WORKER_TYPES = {
  hunter: { 
    name: 'Hunter', 
    icon: '🏹', 
    description: 'Helps gather meat from hunts',
    bonus: '+10% meat from hunts per level',
    baseCost: 50,
    color: 'from-amber-700 to-amber-900'
  },
  cook: { 
    name: 'Cook', 
    icon: '👨‍🍳', 
    description: 'Assists in the kitchen',
    bonus: '+5% satisfaction per level',
    baseCost: 60,
    color: 'from-orange-700 to-orange-900'
  },
  crafter: { 
    name: 'Crafter', 
    icon: '⚒️', 
    description: 'Helps with crafting items',
    bonus: '+8% chance for extra items per level',
    baseCost: 40,
    color: 'from-stone-600 to-stone-800'
  }
};

const WORKER_NAMES = [
  'Taro', 'Jiro', 'Saburo', 'Hanako', 'Sakura', 'Yuki', 'Hana', 'Sora', 
  'Kaze', 'Mizu', 'Tsuki', 'Hoshi', 'Mori', 'Kawa', 'Yama', 'Nami', 'Ryu'
];

function WorkersContent() {
  const { gameState, hireWorker, addWorkerExp, addMoney } = useGame();
  const [showHire, setShowHire] = useState(false);
  const [selectedType, setSelectedType] = useState(null);

  const getHireCost = (type) => {
    const typeInfo = WORKER_TYPES[type];
    const currentCount = gameState.workers.filter(w => w.type === type).length;
    return typeInfo.baseCost * (currentCount + 1);
  };

  const handleHire = (type) => {
    const cost = getHireCost(type);
    if (gameState.money < cost) return;
    
    addMoney(-cost);
    const usedNames = gameState.workers.map(w => w.name);
    const availableNames = WORKER_NAMES.filter(n => !usedNames.includes(n));
    const randomName = availableNames.length > 0 
      ? availableNames[Math.floor(Math.random() * availableNames.length)]
      : WORKER_NAMES[Math.floor(Math.random() * WORKER_NAMES.length)];
    hireWorker(type, randomName);
    setShowHire(false);
    setSelectedType(null);
  };

  const getExpProgress = (worker) => {
    return (worker.exp % 100);
  };

  const trainWorker = (workerId) => {
    if (gameState.money < 10) return;
    addMoney(-10);
    addWorkerExp(workerId, 25);
  };

  const getWorkerTypeInfo = (type) => WORKER_TYPES[type] || { name: type, icon: '👤', color: 'from-stone-600 to-stone-800' };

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

          {/* All Workers List */}
          {gameState.workers.length > 0 ? (
            <div className="space-y-3 mb-6">
              <h3 className="text-teal-200 font-medium text-sm">Your Team ({gameState.workers.length})</h3>
              {gameState.workers.map((worker, i) => {
                const typeInfo = getWorkerTypeInfo(worker.type);
                const expProgress = getExpProgress(worker);
                
                return (
                  <motion.div
                    key={worker.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className={`bg-gradient-to-r ${typeInfo.color} rounded-2xl p-4 border border-white/10 shadow-lg`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{typeInfo.icon}</span>
                        <div>
                          <p className="text-white font-bold text-lg">{worker.name}</p>
                          <p className="text-white/60 text-sm capitalize">{worker.type}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="bg-black/30 px-3 py-1 rounded-lg">
                          <span className="text-white font-bold text-lg">Lv.{worker.level}</span>
                        </div>
                      </div>
                    </div>

                    {/* Experience Bar */}
                    {worker.level < 10 && (
                      <div className="mb-3">
                        <div className="flex justify-between text-xs text-white/60 mb-1">
                          <span>Experience</span>
                          <span>{expProgress}/100</span>
                        </div>
                        <div className="h-2 bg-black/30 rounded-full overflow-hidden">
                          <motion.div 
                            className="h-full bg-white/70"
                            initial={{ width: 0 }}
                            animate={{ width: `${expProgress}%` }}
                            transition={{ duration: 0.5 }}
                          />
                        </div>
                      </div>
                    )}

                    {worker.level >= 10 && (
                      <div className="mb-3 text-center">
                        <span className="text-amber-300 font-bold text-sm">⭐ MAX LEVEL ⭐</span>
                      </div>
                    )}

                    {/* Stats & Actions */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1 bg-black/20 rounded-lg p-2">
                        <p className="text-white/50 text-xs">Bonus</p>
                        <p className="text-white text-xs font-medium">{typeInfo.bonus}</p>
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
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 bg-stone-800/40 rounded-2xl border border-stone-700/30 mb-6">
              <span className="text-6xl block mb-4">👥</span>
              <p className="text-stone-400 mb-2">No workers hired yet</p>
              <p className="text-stone-500 text-sm">Hire workers to boost your productivity!</p>
            </div>
          )}

          {/* Worker Type Summary */}
          <div className="bg-stone-800/40 rounded-2xl p-4 border border-stone-700/30">
            <h3 className="text-stone-300 font-medium mb-3 text-sm">Team Composition</h3>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(WORKER_TYPES).map(([type, info]) => {
                const count = gameState.workers.filter(w => w.type === type).length;
                return (
                  <div key={type} className="text-center p-3 bg-stone-700/30 rounded-xl">
                    <span className="text-2xl block">{info.icon}</span>
                    <p className="text-stone-300 text-xs mt-1">{info.name}</p>
                    <p className="text-teal-400 font-bold">{count}</p>
                  </div>
                );
              })}
            </div>
          </div>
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
                  {Object.entries(WORKER_TYPES).map(([type, typeInfo]) => {
                    const cost = getHireCost(type);
                    const canAfford = gameState.money >= cost;
                    const currentCount = gameState.workers.filter(w => w.type === type).length;
                    
                    return (
                      <button
                        key={type}
                        onClick={() => setSelectedType({ type, ...typeInfo })}
                        className={`w-full p-4 rounded-xl border transition-all text-left ${
                          selectedType?.type === type
                            ? 'bg-teal-800/60 border-teal-500'
                            : 'bg-stone-800/60 border-stone-700/50 hover:bg-stone-700/60'
                        }`}
                      >
                        <div className="flex items-center justify-between">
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
                          <div className="text-right">
                            <span className="text-stone-500 text-xs">Currently</span>
                            <p className="text-teal-400 font-bold">{currentCount}</p>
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