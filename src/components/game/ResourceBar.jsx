import React from 'react';
import { useGame } from './GameProvider';
import { motion } from 'framer-motion';

export default function ResourceBar() {
  const { gameState, SEASONS } = useGame();
  const season = SEASONS[gameState.season];

  const keyResources = [
    { key: 'meat', icon: '🥩', label: 'Meat' },
    { key: 'bones', icon: '🦴', label: 'Bones' },
    { key: 'wood', icon: '🪵', label: 'Wood' },
    { key: 'stone', icon: '🪨', label: 'Stone' }
  ];

  return (
    <motion.div 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-gradient-to-r from-amber-900/90 to-stone-800/90 backdrop-blur-sm rounded-2xl p-3 shadow-lg border border-amber-700/30"
    >
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-amber-950/50 px-3 py-1.5 rounded-xl">
            <span className="text-lg">{season.icon}</span>
            <span className="text-amber-100 font-medium text-sm">Day {gameState.day}</span>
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