import React, { useState } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import { motion, AnimatePresence } from 'framer-motion';

const GATHERING_SPOTS = [
  { id: 'trees', name: '木', icon: '🌳', resources: [{ item: 'wood', min: 1, max: 3 }], action: '伐採' },
  { id: 'rocks', name: '石', icon: '🪨', resources: [{ item: 'stone', min: 1, max: 2 }], action: '採掘' },
  { id: 'plants', name: '草', icon: '🌿', resources: [{ item: 'plantFiber', min: 2, max: 5 }], action: '採取' },
  { id: 'riverbank', name: '川辺', icon: '🏞️', resources: [{ item: 'clay', min: 1, max: 3 }], action: '掘る' },
  { id: 'bushes', name: '果実', icon: '🫐', resources: [{ item: 'berries', min: 2, max: 6 }], action: '摘む' },
  { id: 'forest', name: '林床', icon: '🍄', resources: [{ item: 'mushrooms', min: 1, max: 4 }, { item: 'nuts', min: 1, max: 3 }], action: '拾う' },
  { id: 'garden', name: '野草', icon: '🥬', resources: [{ item: 'vegetables', min: 2, max: 4 }], action: '収穫' }
];

function ForestContent() {
  const { addInventory, gameState, SEASONS } = useGame();
  const [gathering, setGathering] = useState(null);
  const [results, setResults] = useState([]);
  const [showGuide, setShowGuide] = useState(false);
  const season = SEASONS[gameState.season];

  const resourceGuide = [
    { resource: '木', icon: '🪵', uses: ['罠の材料', '石斧の材料', '燃料'] },
    { resource: '石', icon: '🪨', uses: ['石斧', '石包丁', '罠の材料'] },
    { resource: '粘土', icon: '🏺', uses: ['土器を作る'] },
    { resource: '草', icon: '🌿', uses: ['縄を作る', '罠の材料'] },
    { resource: '果実', icon: '🫐', uses: ['料理の材料'] },
    { resource: 'キノコ', icon: '🍄', uses: ['料理の材料', 'スープ'] },
    { resource: '野草', icon: '🥬', uses: ['料理の材料', 'スープ'] }
  ];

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
    <div className="min-h-screen relative overflow-hidden p-4">
      {/* Forest Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1511497584788-876760111969?w=1600&q=80" 
          alt="Deep forest"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-green-950/60 via-green-900/70 to-stone-900/80" />
      </div>

      <div className="max-w-lg mx-auto space-y-4 relative z-10">
        <BackButton />
        <ResourceBar />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-green-900/85 to-stone-800/85 backdrop-blur-md rounded-3xl p-6 border-2 border-green-700/50 shadow-2xl"
          style={{
            boxShadow: 'inset 0 -4px 8px rgba(0,0,0,0.4), 0 8px 24px rgba(0,0,0,0.6)'
          }}
        >
          <div className="text-center mb-6">
            <span className="text-5xl drop-shadow-lg">🌲</span>
            <h1 className="text-2xl font-bold text-green-100 mt-2 drop-shadow-lg">森で採取</h1>
            <p className="text-green-300/80 text-sm drop-shadow">木・石・粘土・草・キノコ・果実を採取できます</p>
          </div>

          {/* Resource Guide Panel */}
          <div className="mb-4">
            <button
              onClick={() => setShowGuide(!showGuide)}
              className="w-full bg-green-950/50 hover:bg-green-950/70 rounded-xl p-3 border border-green-800/30 transition-colors flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">📚</span>
                <span className="text-green-200 font-medium">資源ガイド</span>
              </div>
              <span className="text-green-400 text-xl">{showGuide ? '▼' : '▶'}</span>
            </button>
            
            <AnimatePresence>
              {showGuide && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="bg-green-950/30 rounded-xl p-4 mt-2 border border-green-800/20">
                    <div className="space-y-3">
                      {resourceGuide.map((item, i) => (
                        <motion.div
                          key={item.resource}
                          initial={{ x: -20, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          transition={{ delay: i * 0.05 }}
                          className="bg-stone-900/40 rounded-lg p-3"
                        >
                          <div className="flex items-start gap-3">
                            <span className="text-2xl">{item.icon}</span>
                            <div className="flex-1">
                              <p className="text-green-200 font-medium mb-1">{item.resource}</p>
                              <div className="space-y-1">
                                {item.uses.map((use, j) => (
                                  <p key={j} className="text-green-400/80 text-xs flex items-center gap-1">
                                    <span className="text-green-500">→</span>
                                    {use}
                                  </p>
                                ))}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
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
                <h3 className="text-xl font-bold text-green-100 text-center mb-4">採取完了！</h3>
                <div className="space-y-2">
                  {results.map((r, i) => (
                    <div key={i} className="flex items-center justify-between bg-green-950/50 rounded-xl p-3">
                      <span className="text-green-200 capitalize">{r.item}</span>
                      <span className="text-green-400 font-bold">+{r.amount}</span>
                    </div>
                  ))}
                </div>
                <p className="text-green-400/50 text-sm text-center mt-4">タップして続ける</p>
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