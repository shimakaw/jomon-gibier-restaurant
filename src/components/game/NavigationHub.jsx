import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { useGame } from './GameProvider';

const navItems = [
  { page: 'Forest', icon: '🌲', label: '森へ', color: 'from-green-700 to-green-900' },
  { page: 'Hunting', icon: '🏹', label: '狩りへ', color: 'from-amber-700 to-amber-900', requiresTech: 'smallHunting' },
  { page: 'Butchering', icon: '🔪', label: '解体', color: 'from-red-700 to-red-900', requiresTech: 'stoneKnife' },
  { page: 'Cooking', icon: '🍳', label: '調理', color: 'from-orange-600 to-orange-800', requiresTech: 'fire' },
  { page: 'Crafting', icon: '🛠️', label: '加工', color: 'from-stone-600 to-stone-800' },
  { page: 'Restaurant', icon: '🏠', label: 'レストラン', color: 'from-amber-600 to-amber-800', requiresTech: 'fire' },
  { page: 'TechTree', icon: '📜', label: '技術', color: 'from-indigo-700 to-indigo-900' },
  { page: 'Workers', icon: '👥', label: 'バイト', color: 'from-teal-700 to-teal-900' },
  { page: 'Encyclopedia', icon: '📖', label: '図鑑', color: 'from-rose-700 to-rose-900' }
];

export default function NavigationHub({ compact = false }) {
  const { gameState } = useGame();

  const shouldHideAdvanced = !gameState.tutorial.completed;

  const isUnlocked = (item) => {
    if (!item.requiresTech) return true;
    return gameState.unlockedTechs.includes(item.requiresTech);
  };

  if (compact) {
    return (
      <div className="flex flex-wrap justify-center gap-2">
        {navItems.map((item, i) => {
          const unlocked = isUnlocked(item);
          return (
            <motion.div
              key={item.page}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              {unlocked ? (
                <Link to={createPageUrl(item.page)}>
                  <div className={`bg-gradient-to-br ${item.color} p-2 rounded-xl shadow-lg hover:scale-110 transition-transform cursor-pointer`}>
                    <span className="text-xl">{item.icon}</span>
                  </div>
                </Link>
              ) : (
                <div className="bg-stone-800/50 p-2 rounded-xl opacity-40 cursor-not-allowed">
                  <span className="text-xl grayscale">🔒</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-3 gap-3">
      {navItems.map((item, i) => {
        const unlocked = isUnlocked(item);
        
        // Hide advanced features during tutorial
        if (shouldHideAdvanced && (item.page === 'Workers' || item.page === 'Restaurant' || item.page === 'Encyclopedia')) {
          return null;
        }

        // Highlight Forest on tutorial step 0
        const shouldHighlight = gameState.tutorial.step === 0 && item.page === 'Forest';

        return (
          <motion.div
            key={item.page}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: i * 0.08, type: 'spring', stiffness: 200 }}
          >
            {unlocked ? (
              <Link to={createPageUrl(item.page)}>
                <div className={`bg-gradient-to-br ${item.color} p-4 rounded-2xl shadow-xl hover:scale-105 hover:shadow-2xl transition-all cursor-pointer border ${shouldHighlight ? 'border-amber-400 border-4 animate-pulse' : 'border-white/10'}`}>
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-3xl drop-shadow-lg">{item.icon}</span>
                    <span className="text-white font-semibold text-sm tracking-wide">{item.label}</span>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="bg-stone-800/60 p-4 rounded-2xl opacity-50 border border-stone-700/30">
                <div className="flex flex-col items-center gap-2">
                  <span className="text-3xl grayscale">🔒</span>
                  <span className="text-stone-400 font-medium text-sm">{item.label}</span>
                </div>
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}