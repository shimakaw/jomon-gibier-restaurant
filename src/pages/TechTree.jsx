import React, { useState } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import { motion, AnimatePresence } from 'framer-motion';

const TECH_COSTS = {
  fire: { wood: 5, stone: 3 },
  rope: { plantFiber: 10 },
  trap: { rope: 3, wood: 5 },
  smallHunting: { trap: 2 },
  stoneAxe: { stone: 8, wood: 5, rope: 2 },
  stoneKnife: { stone: 5, wood: 2 },
  bigHunting: { stoneAxe: 1, trap: 3 },
  pottery: { clay: 10 },
  boiling: { pottery: 2 },
  boneBroth: { pottery: 1, bones: 5 },
  preservation: { wood: 10 },
  fermentation: { pottery: 3, vegetables: 5 }
};

function TechTreeContent() {
  const { gameState, TECHNOLOGIES, unlockTech, canUnlockTech, hasInventory, removeInventory } = useGame();
  const [selectedTech, setSelectedTech] = useState(null);
  const [unlockResult, setUnlockResult] = useState(null);

  const isUnlocked = (techId) => gameState.unlockedTechs.includes(techId);

  const canAfford = (techId) => {
    const cost = TECH_COSTS[techId];
    if (!cost) return true;
    return Object.entries(cost).every(([item, amount]) => hasInventory(item, amount));
  };

  const handleUnlock = (techId) => {
    if (!canUnlockTech(techId) || isUnlocked(techId) || !canAfford(techId)) return;
    
    const cost = TECH_COSTS[techId];
    if (cost) {
      Object.entries(cost).forEach(([item, amount]) => removeInventory(item, amount));
    }
    
    unlockTech(techId);
    setUnlockResult(TECHNOLOGIES[techId]);
    setSelectedTech(null);
  };

  const techGroups = [
    { 
      name: 'Basic Survival',
      techs: ['fire', 'rope', 'trap', 'smallHunting']
    },
    {
      name: 'Stone Tools',
      techs: ['stoneAxe', 'stoneKnife', 'bigHunting']
    },
    {
      name: 'Pottery & Cooking',
      techs: ['pottery', 'boiling', 'boneBroth']
    },
    {
      name: 'Preservation',
      techs: ['preservation', 'fermentation']
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-stone-900 to-stone-900 p-4">
      <div className="max-w-lg mx-auto space-y-4">
        <BackButton />
        <ResourceBar />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-indigo-900/40 to-stone-800/40 rounded-3xl p-6 border border-indigo-800/30"
        >
          <div className="text-center mb-6">
            <span className="text-5xl">📜</span>
            <h1 className="text-2xl font-bold text-indigo-100 mt-2">Technology Tree</h1>
            <p className="text-indigo-300/60 text-sm">
              Unlocked: {gameState.unlockedTechs.length}/{Object.keys(TECHNOLOGIES).length}
            </p>
          </div>

          {techGroups.map((group, gi) => (
            <motion.div
              key={group.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: gi * 0.1 }}
              className="mb-6"
            >
              <h3 className="text-indigo-300 font-medium mb-3 text-sm">{group.name}</h3>
              <div className="grid grid-cols-2 gap-2">
                {group.techs.map((techId, ti) => {
                  const tech = TECHNOLOGIES[techId];
                  const unlocked = isUnlocked(techId);
                  const available = canUnlockTech(techId) && !unlocked;
                  const affordable = canAfford(techId);
                  
                  return (
                    <motion.button
                      key={techId}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: gi * 0.1 + ti * 0.05 }}
                      onClick={() => setSelectedTech(tech)}
                      className={`p-3 rounded-xl border transition-all text-left ${
                        unlocked 
                          ? 'bg-green-900/40 border-green-700/50' 
                          : available && affordable
                            ? 'bg-indigo-900/40 border-indigo-600/50 hover:bg-indigo-800/40'
                            : available && !affordable
                              ? 'bg-yellow-900/40 border-yellow-700/50'
                              : 'bg-stone-800/40 border-stone-700/30 opacity-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{tech.icon}</span>
                        <div>
                          <p className={`font-medium text-sm ${unlocked ? 'text-green-300' : 'text-stone-200'}`}>
                            {tech.name}
                          </p>
                          {unlocked && <span className="text-xs text-green-400">✓ Unlocked</span>}
                          {!unlocked && available && !affordable && (
                            <span className="text-xs text-yellow-400">Need resources</span>
                          )}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Tech details modal */}
        <AnimatePresence>
          {selectedTech && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
              onClick={() => setSelectedTech(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={e => e.stopPropagation()}
                className="bg-gradient-to-br from-indigo-900 to-stone-800 rounded-3xl p-6 max-w-sm w-full border border-indigo-700/50"
              >
                <div className="text-center">
                  <span className="text-6xl">{selectedTech.icon}</span>
                  <h3 className="text-xl font-bold text-indigo-100 mt-4">{selectedTech.name}</h3>
                  <p className="text-stone-400 mt-2">{selectedTech.description}</p>
                </div>

                {selectedTech.requires.length > 0 && (
                  <div className="mt-4">
                    <p className="text-stone-500 text-sm mb-2">Requires:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedTech.requires.map(req => (
                        <span 
                          key={req}
                          className={`text-sm px-2 py-1 rounded ${
                            isUnlocked(req) ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'
                          }`}
                        >
                          {TECHNOLOGIES[req]?.icon} {TECHNOLOGIES[req]?.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {TECH_COSTS[selectedTech.id] && (
                  <div className="mt-4">
                    <p className="text-stone-500 text-sm mb-2">Cost:</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(TECH_COSTS[selectedTech.id]).map(([item, amount]) => (
                        <span 
                          key={item}
                          className={`text-sm px-2 py-1 rounded ${
                            hasInventory(item, amount) ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'
                          }`}
                        >
                          {amount}x {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-6 flex gap-3">
                  <ActionButton 
                    onClick={() => setSelectedTech(null)} 
                    variant="secondary"
                    className="flex-1"
                  >
                    Close
                  </ActionButton>
                  {!isUnlocked(selectedTech.id) && (
                    <ActionButton 
                      onClick={() => handleUnlock(selectedTech.id)}
                      disabled={!canUnlockTech(selectedTech.id) || !canAfford(selectedTech.id)}
                      variant="primary"
                      className="flex-1"
                    >
                      Unlock
                    </ActionButton>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Unlock celebration */}
        <AnimatePresence>
          {unlockResult && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
              onClick={() => setUnlockResult(null)}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="bg-gradient-to-br from-amber-800 to-amber-950 rounded-3xl p-8 max-w-sm w-full border border-amber-600/50 text-center"
              >
                <motion.span 
                  className="text-8xl block"
                  initial={{ rotate: -180, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                >
                  {unlockResult.icon}
                </motion.span>
                <h3 className="text-2xl font-bold text-amber-100 mt-4">Technology Unlocked!</h3>
                <p className="text-amber-300 text-xl mt-2">{unlockResult.name}</p>
                <p className="text-amber-400/60 mt-2">{unlockResult.description}</p>
                <p className="text-amber-500/50 text-sm mt-6">Tap to continue</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function TechTree() {
  return (
    <GameProvider>
      <TechTreeContent />
    </GameProvider>
  );
}