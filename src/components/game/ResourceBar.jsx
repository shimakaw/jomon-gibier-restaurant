import React from 'react';
import { useGame } from './GameProvider';
import { motion } from 'framer-motion';

export default function ResourceBar() {
  const { gameState, SEASONS } = useGame();
  const season = SEASONS[gameState.season];

  const keyResources = [
    { key: 'meat', icon: '🥩', label: '肉' },
    { key: 'bones', icon: '🦴', label: '骨' },
    { key: 'wood', icon: '🪵', label: '木' },
    { key: 'stone', icon: '🪨', label: '石' }
  ];

  return (
    <motion.div 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-gradient-to-r from-amber-900/90 to-stone-800/90 backdrop-blur-sm rounded-2xl p-3 shadow-2xl border-2 border-amber-600/40"
      style={{
        boxShadow: 'inset 0 -2px 4px rgba(0,0,0,0.3), 0 4px 12px rgba(0,0,0,0.5)'
      }}
    >
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-amber-800/60 border-2 border-amber-600/50 flex items-center justify-center shadow-inner">
            <span className="text-2xl">🧑</span>
          </div>
          <div className="flex items-center gap-1.5 bg-amber-950/50 px-3 py-1.5 rounded-xl">
            <span className="text-lg">{season.icon}</span>
            <span className="text-amber-100 font-medium text-sm">{gameState.day}日目</span>
          </div>
          <div className="flex items-center gap-1.5 bg-amber-950/50 px-3 py-1.5 rounded-xl">
            <span className="text-lg">🐚</span>
            <span className="text-amber-100 font-medium text-sm">{gameState.money}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-amber-950/50 px-3 py-1.5 rounded-xl">
            <span className="text-lg">⭐</span>
            <span className="text-amber-100 font-medium text-sm">{gameState.reputation}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {keyResources.map(r => (
            <div key={r.key} className="flex items-center gap-1 bg-stone-900/50 px-2 py-1 rounded-lg">
              <span className="text-sm">{r.icon}</span>
              <span className="text-stone-200 text-xs font-medium">{gameState.inventory[r.key] || 0}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}