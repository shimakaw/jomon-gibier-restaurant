import React from 'react';
import { useGame } from './GameProvider';
import { motion } from 'framer-motion';

export default function StaminaBar() {
  const { gameState } = useGame();
  
  const staminaPercent = (gameState.currentStamina / gameState.maxStamina) * 100;
  const staminaColor = staminaPercent > 50 ? 'bg-green-500' : staminaPercent > 25 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <motion.div 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-gradient-to-r from-stone-900/90 to-stone-800/90 backdrop-blur-sm rounded-2xl p-3 shadow-2xl border-2 border-stone-600/40"
    >
      <div className="space-y-2">
        {/* Stamina */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-stone-300 text-sm font-medium">体力</span>
            <span className="text-stone-300 text-xs">{gameState.currentStamina} / {gameState.maxStamina}</span>
          </div>
          <div className="w-full bg-stone-700 rounded-full h-3 overflow-hidden">
            <motion.div
              className={`h-full ${staminaColor} transition-all`}
              initial={{ width: 0 }}
              animate={{ width: `${staminaPercent}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Skills and Day */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <span className="text-amber-400">
              🍳 料理: {gameState.cookingSkill.toFixed(1)}
            </span>
            <span className="text-stone-400">
              📅 縄文 {gameState.dayCount} 日目
            </span>
          </div>
          {gameState.ateToday && (
            <span className="text-green-400 text-xs">✓ 食事済み</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}