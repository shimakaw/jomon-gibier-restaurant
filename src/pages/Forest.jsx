import React, { useState } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import { motion, AnimatePresence } from 'framer-motion';

const GATHERING_SPOTS = [
  { id: 'trees', name: 'Trees', icon: '🌳', resources: [{ item: 'wood', min: 1, max: 3 }], action: 'Chop' },
  { id: 'rocks', name: 'Rocks', icon: '🪨', resources: [{ item: 'stone', min: 1, max: 2 }], action: 'Mine' },
  { id: 'plants', name: 'Plants', icon: '🌿', resources: [{ item: 'plantFiber', min: 2, max: 5 }], action: 'Gather' },
  { id: 'riverbank', name: 'Riverbank', icon: '🏞️', resources: [{ item: 'clay', min: 1, max: 3 }], action: 'Dig' },
  { id: 'bushes', name: 'Berry Bushes', icon: '🫐', resources: [{ item: 'berries', min: 2, max: 6 }], action: 'Pick' },
  { id: 'forest', name: 'Forest Floor', icon: '🍄', resources: [{ item: 'mushrooms', min: 1, max: 4 }, { item: 'nuts', min: 1, max: 3 }], action: 'Forage' },
  { id: 'garden', name: 'Wild Garden', icon: '🥬', resources: [{ item: 'vegetables', min: 2, max: 4 }], action: 'Harvest' }
];

function ForestContent() {
  const { addInventory, gameState, SEASONS } = useGame();
  const [gathering, setGathering] = useState(null);
  const [results, setResults] = useState([]);
  const season = SEASONS[gameState.season];

  const handleGather = (spot) => {
    setGathering(spot.id);
    setResults([]);

    setTimeout(() => {
      const gathered = [];
      spot.resources.forEach(r => {
        let amount = Math.floor(Math.random() * (r.max - r.min + 1)) + r.min;
        // Season bonus
        if (season.bonus === r.item) {
          amount = Math.floor(amount * 1.5);
        }
        addInventory(r.item, amount);
        gathered.push({ item: r.item, amount });
      });
      setResults(gathered);
      setGathering(null);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-950 via-stone-900 to-stone-900 p-4">
      <div className="max-w-lg mx-auto space-y-4">
        <BackButton />
        <ResourceBar />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-green-900/40 to-stone-800/40 rounded-3xl p-6 border border-green-800/30"
        >
          <div className="text-center mb-6">
            <span className="text-5xl">🌲</span>
            <h1 className="text-2xl font-bold text-green-100 mt-2">Forest Gathering</h1>
            <p className="text-green-300/60 text-sm">Collect resources from nature</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {GATHERING_SPOTS.map((spot, i) => (
              <motion.div
                key={spot.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.08 }}
                className="bg-stone-800/60 rounded-2xl p-4 border border-stone-700/30"
              >
                <div className="text-center mb-3">
                  <span className="text-3xl">{spot.icon}</span>
                  <p className="text-stone-200 font-medium mt-1">{spot.name}</p>
                  <p className="text-stone-500 text-xs">
                    {spot.resources.map(r => r.item).join(', ')}
                  </p>
                </div>
                <ActionButton
                  onClick={() => handleGather(spot)}
                  disabled={gathering !== null}
                  variant="success"
                  size="sm"
                  className="w-full"
                >
                  {gathering === spot.id ? '...' : spot.action}
                </ActionButton>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Results popup */}
        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
              onClick={() => setResults([])}
            >
              <div className="bg-gradient-to-br from-green-900 to-stone-800 rounded-3xl p-6 max-w-sm w-full border border-green-700/50">
                <h3 className="text-xl font-bold text-green-100 text-center mb-4">Gathered!</h3>
                <div className="space-y-2">
                  {results.map((r, i) => (
                    <div key={i} className="flex items-center justify-between bg-green-950/50 rounded-xl p-3">
                      <span className="text-green-200 capitalize">{r.item}</span>
                      <span className="text-green-400 font-bold">+{r.amount}</span>
                    </div>
                  ))}
                </div>
                <p className="text-green-400/50 text-sm text-center mt-4">Tap to continue</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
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