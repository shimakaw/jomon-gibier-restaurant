import React, { useState } from 'react';
import { GameProvider, useGame, DEER_PARTS } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import BackButton from '@/components/game/BackButton';
import { motion, AnimatePresence } from 'framer-motion';

const DEER_ANATOMY = {
  loin: { position: { top: '25%', left: '55%' }, icon: '🥩' },
  shoulder: { position: { top: '30%', left: '25%' }, icon: '🍖' },
  leg: { position: { top: '70%', left: '30%' }, icon: '🦵' },
  ribs: { position: { top: '45%', left: '45%' }, icon: '🦴' },
  neck: { position: { top: '15%', left: '15%' }, icon: '🍖' },
  bones: { position: { top: '80%', left: '60%' }, icon: '🦴' },
  liver: { position: { top: '40%', left: '60%' }, icon: '🫀' },
  heart: { position: { top: '35%', left: '35%' }, icon: '❤️' },
  skin: { position: { top: '55%', left: '75%' }, icon: '📜' },
  sinew: { position: { top: '65%', left: '15%' }, icon: '🪢' },
  fat: { position: { top: '50%', left: '25%' }, icon: '🧈' },
  antlers: { position: { top: '5%', left: '20%' }, icon: '🦌' }
};

const QUALITY_COLORS = {
  premium: 'from-amber-600 to-amber-800 border-amber-500',
  good: 'from-green-700 to-green-900 border-green-600',
  standard: 'from-stone-600 to-stone-800 border-stone-500',
  organ: 'from-red-700 to-red-900 border-red-600',
  crafting: 'from-indigo-700 to-indigo-900 border-indigo-600',
  cooking: 'from-orange-700 to-orange-900 border-orange-600'
};

const COOKING_TIPS = {
  loin: "Best served quickly roasted over high heat. The tender meat should be pink in the center.",
  shoulder: "Slow-cook in a clay pot with wild vegetables for best results. The connective tissue breaks down into rich gelatin.",
  leg: "Cut into thin strips for skewers. Marinating in crushed berries tenderizes the lean meat.",
  ribs: "Smoke slowly with aromatic wood. The fat between the bones keeps the meat moist.",
  neck: "Use for stews and broths. The tough meat becomes tender with long cooking.",
  bones: "Crack open for marrow, or simmer for hours to make nutritious bone broth.",
  liver: "Must be eaten fresh! Quick sear over hot coals - don't overcook or it becomes bitter.",
  heart: "Slice thin and briefly sear. The muscular meat has a clean, pure taste.",
  skin: "Not edible - use for leather crafting, clothing, and containers.",
  sinew: "Essential crafting material for binding tools and making bowstrings.",
  fat: "Render slowly for cooking oil. Also used to preserve smoked meat.",
  antlers: "Prized for tool handles and decorative crafts. Ground antler used medicinally."
};

const SEASONAL_NOTES = {
  spring: "Deer are lean after winter. Meat is lighter but less fatty.",
  summer: "Peak condition. Rich flavor and good fat content.",
  autumn: "Deer build fat reserves. Most flavorful meat of the year.",
  winter: "Fat reserves used. Meat is gamier but still nutritious."
};

function EncyclopediaContent() {
  const { gameState, SEASONS } = useGame();
  const [selectedPart, setSelectedPart] = useState(null);
  const season = SEASONS[gameState.season];

  const isDiscovered = (partId) => gameState.unlockedDeerParts.includes(partId);

  const discoveredCount = Object.keys(DEER_PARTS).filter(p => isDiscovered(p)).length;
  const totalParts = Object.keys(DEER_PARTS).length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-950 via-stone-900 to-stone-900 p-4">
      <div className="max-w-lg mx-auto space-y-4">
        <BackButton />
        <ResourceBar />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-rose-900/40 to-stone-800/40 rounded-3xl p-6 border border-rose-800/30"
        >
          <div className="text-center mb-6">
            <span className="text-5xl">📖</span>
            <h1 className="text-2xl font-bold text-rose-100 mt-2">Deer Encyclopedia</h1>
            <p className="text-rose-300/60 text-sm">
              Discovered: {discoveredCount}/{totalParts} parts
            </p>
          </div>

          {/* Progress bar */}
          <div className="mb-6">
            <div className="h-3 bg-stone-800 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-rose-600 to-rose-400"
                initial={{ width: 0 }}
                animate={{ width: `${(discoveredCount / totalParts) * 100}%` }}
                transition={{ duration: 1 }}
              />
            </div>
          </div>

          {/* Deer silhouette with parts */}
          <div className="relative bg-stone-900/60 rounded-2xl p-4 mb-6 h-64 overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center opacity-30">
              <span className="text-9xl">🦌</span>
            </div>
            
            {Object.entries(DEER_ANATOMY).map(([partId, data]) => {
              const discovered = isDiscovered(partId);
              const part = DEER_PARTS[partId];
              
              return (
                <motion.button
                  key={partId}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: Math.random() * 0.5 }}
                  onClick={() => discovered && setSelectedPart(part)}
                  style={data.position}
                  className={`absolute w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    discovered 
                      ? 'bg-rose-700/80 hover:bg-rose-600 cursor-pointer' 
                      : 'bg-stone-700/50 cursor-not-allowed'
                  }`}
                >
                  {discovered ? (
                    <span className="text-lg">{data.icon}</span>
                  ) : (
                    <span className="text-stone-500">?</span>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Seasonal note */}
          <div className="bg-stone-800/40 rounded-xl p-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">{season.icon}</span>
              <span className="text-stone-300 font-medium">{season.name} Notes</span>
            </div>
            <p className="text-stone-400 text-sm">{SEASONAL_NOTES[gameState.season]}</p>
          </div>

          {/* Parts list */}
          <div className="space-y-2">
            <h3 className="text-stone-400 text-sm mb-3">Discovered Parts</h3>
            {Object.entries(DEER_PARTS).map(([partId, part]) => {
              const discovered = isDiscovered(partId);
              const quality = part.quality;
              
              return (
                <motion.button
                  key={partId}
                  onClick={() => discovered && setSelectedPart(part)}
                  className={`w-full p-3 rounded-xl border text-left transition-all ${
                    discovered 
                      ? `bg-gradient-to-r ${QUALITY_COLORS[quality]} hover:brightness-110` 
                      : 'bg-stone-800/40 border-stone-700/30 opacity-40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{discovered ? DEER_ANATOMY[partId]?.icon : '❓'}</span>
                      <div>
                        <p className={`font-medium ${discovered ? 'text-white' : 'text-stone-500'}`}>
                          {discovered ? part.name : '???'}
                        </p>
                        {discovered && (
                          <p className="text-white/60 text-xs capitalize">{quality}</p>
                        )}
                      </div>
                    </div>
                    {discovered && (
                      <span className="text-white/60 text-sm">
                        {gameState.inventory[partId] || 0} in stock
                      </span>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Part details modal */}
        <AnimatePresence>
          {selectedPart && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
              onClick={() => setSelectedPart(null)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 50 }}
                onClick={e => e.stopPropagation()}
                className={`bg-gradient-to-br ${QUALITY_COLORS[selectedPart.quality]} rounded-3xl p-6 max-w-sm w-full border`}
              >
                <div className="text-center">
                  <span className="text-6xl">{DEER_ANATOMY[selectedPart.id]?.icon}</span>
                  <h3 className="text-2xl font-bold text-white mt-4">{selectedPart.name}</h3>
                  <p className="text-white/70 capitalize mt-1">{selectedPart.quality} quality</p>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="bg-black/20 rounded-xl p-4">
                    <p className="text-white/60 text-sm mb-1">Description</p>
                    <p className="text-white">{selectedPart.description}</p>
                  </div>

                  <div className="bg-black/20 rounded-xl p-4">
                    <p className="text-white/60 text-sm mb-1">👨‍🍳 Cooking Tips</p>
                    <p className="text-white text-sm">{COOKING_TIPS[selectedPart.id]}</p>
                  </div>

                  <div className="bg-black/20 rounded-xl p-4">
                    <div className="flex justify-between items-center">
                      <span className="text-white/60 text-sm">In Inventory</span>
                      <span className="text-white font-bold text-xl">
                        {gameState.inventory[selectedPart.id] || 0}
                      </span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setSelectedPart(null)}
                  className="w-full mt-4 py-3 bg-black/30 hover:bg-black/40 text-white rounded-xl transition-colors"
                >
                  Close
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function Encyclopedia() {
  return (
    <GameProvider>
      <EncyclopediaContent />
    </GameProvider>
  );
}