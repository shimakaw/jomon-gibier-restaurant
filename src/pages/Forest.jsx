import React, { useState } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import StaminaBar from '@/components/game/StaminaBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import MiniMapNavigation from '@/components/game/MiniMapNavigation';
import { motion, AnimatePresence } from 'framer-motion';

const GATHERING_SPOTS = [
  { id: 'trees', name: '木', icon: '🌳', resources: [{ item: 'wood', min: 1, max: 3 }], action: '伐採', position: { top: '20%', left: '15%' } },
  { id: 'rocks', name: '石', icon: '🪨', resources: [{ item: 'stone', min: 1, max: 2 }], action: '採掘', position: { top: '70%', left: '25%' } },
  { id: 'plants', name: '草', icon: '🌿', resources: [{ item: 'plantFiber', min: 2, max: 5 }], action: '採取', position: { top: '45%', left: '70%' } },
  { id: 'riverbank', name: '川辺', icon: '🏞️', resources: [{ item: 'clay', min: 1, max: 3 }], action: '掘る', position: { top: '75%', left: '65%' } },
  { id: 'bushes', name: '果実', icon: '🫐', resources: [{ item: 'berries', min: 2, max: 6 }], action: '摘む', position: { top: '15%', left: '75%' } },
  { id: 'forest', name: '林床', icon: '🍄', resources: [{ item: 'mushrooms', min: 1, max: 4 }, { item: 'nuts', min: 1, max: 3 }], action: '拾う', position: { top: '50%', left: '20%' } },
  { id: 'garden', name: '野草', icon: '🥬', resources: [{ item: 'vegetables', min: 2, max: 4 }], action: '収穫', position: { top: '30%', left: '45%' } }
];

function ForestContent() {
  const { addInventory, gameState, SEASONS, incrementForestVisits, consumeStamina } = useGame();
  const [gathering, setGathering] = useState(null);
  const [results, setResults] = useState([]);
  const [showGuide, setShowGuide] = useState(false);
  const [floatingTexts, setFloatingTexts] = useState([]);
  const [visited, setVisited] = useState(false);
  const season = SEASONS[gameState.season];

  // Increment forest visits on first render
  React.useEffect(() => {
    if (!visited) {
      incrementForestVisits();
      setVisited(true);
    }
  }, [visited, incrementForestVisits]);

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
    if (gathering || gameState.currentStamina < 10) return;
    
    setGathering(spot.id);
    consumeStamina(10);

    setTimeout(() => {
      const gathered = [];
      spot.resources.forEach(r => {
        let amount = Math.floor(Math.random() * (r.max - r.min + 1)) + r.min;
        // Season bonus
        if (season.bonus === r.item) {
          amount = Math.floor(amount * 1.5);
        }
        addInventory(r.item, amount);
        gathered.push({ item: r.item, amount, icon: spot.icon });
      });
      
      // Add floating text
      const textId = Date.now();
      setFloatingTexts(prev => [...prev, { id: textId, spot, gathered }]);
      setTimeout(() => {
        setFloatingTexts(prev => prev.filter(t => t.id !== textId));
      }, 2000);
      
      setGathering(null);
    }, 800);
  };

  return (
    <div className="min-h-screen relative overflow-hidden p-4 pb-24">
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
        <StaminaBar />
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

          {/* Interactive Resource Map */}
          <div className="relative w-full h-80 bg-gradient-to-b from-green-800/20 to-green-950/30 rounded-2xl border-2 border-green-700/40 overflow-hidden mb-4"
            style={{
              backgroundImage: 'radial-gradient(circle at 20% 30%, rgba(34, 197, 94, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(22, 163, 74, 0.1) 0%, transparent 50%)',
              boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.4)'
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center text-green-700/20 text-xs">
              森のマップ - 資源をタップして採取
            </div>
            {GATHERING_SPOTS.map((spot) => (
              <motion.button
                key={spot.id}
                onClick={() => handleGather(spot)}
                disabled={gathering !== null}
                whileHover={{ scale: gathering ? 1 : 1.15 }}
                whileTap={{ scale: gathering ? 1 : 0.9 }}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ top: spot.position.top, left: spot.position.left }}
              >
                <motion.div
                  animate={{ 
                    y: gathering === spot.id ? [0, -3, 0] : [0, -5, 0],
                  }}
                  transition={{ 
                    duration: gathering === spot.id ? 0.4 : 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="relative"
                >
                  <div className="absolute -inset-2 bg-green-400/20 rounded-full blur-xl" />
                  <div className="relative bg-green-900/70 backdrop-blur-sm rounded-full p-2.5 border-2 border-green-500/50 shadow-xl">
                    <span className="text-2xl drop-shadow-lg filter brightness-110">{spot.icon}</span>
                  </div>
                </motion.div>
              </motion.button>
            ))}

            {/* Floating text animations */}
            <AnimatePresence>
              {floatingTexts.map((text) => (
                <motion.div
                  key={text.id}
                  initial={{ y: 0, opacity: 1, scale: 0.8 }}
                  animate={{ y: -60, opacity: 0, scale: 1.2 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2, ease: "easeOut" }}
                  className="absolute pointer-events-none"
                  style={{ 
                    top: text.spot.position.top, 
                    left: text.spot.position.left,
                    transform: 'translate(-50%, -50%)'
                  }}
                >
                  <div className="bg-green-900/90 backdrop-blur-sm px-3 py-1.5 rounded-xl border-2 border-green-400/50 shadow-2xl">
                    {text.gathered.map((g, i) => (
                      <p key={i} className="text-green-100 font-bold text-sm whitespace-nowrap">
                        {g.item} +{g.amount}
                      </p>
                    ))}
                  </div>
                </motion.div>
              ))}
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
      </div>

      <MiniMapNavigation currentPage="Forest" />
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