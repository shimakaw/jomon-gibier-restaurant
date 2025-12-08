import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useGame } from './GameProvider';
import { motion } from 'framer-motion';

const LOCATIONS = [
  { id: 'Hub', label: '集落', icon: '🏘️', unlocked: true },
  { id: 'Forest', label: '森', icon: '🌲', requires: null },
  { id: 'Hunting', label: '狩り', icon: '🏹', requires: 'smallHunting' },
  { id: 'Butchering', label: '解体', icon: '🔪', requires: 'stoneKnife' },
  { id: 'Cooking', label: '料理', icon: '🍖', requires: 'fire' },
  { id: 'Crafting', label: 'クラフト', icon: '🛠️', requires: 'rope' },
  { id: 'Storage', label: '倉庫', icon: '📦', requires: null },
  { id: 'TechTree', label: '技術', icon: '📜', requires: null },
  { id: 'Workers', label: '仲間', icon: '👥', requires: null },
  { id: 'Encyclopedia', label: '図鑑', icon: '📖', requires: 'bigHunting' },
  { id: 'Restaurant', label: '店', icon: '🏪', requires: 'restaurant' }
];

export default function MiniMapNavigation({ currentPage }) {
  const { gameState } = useGame();
  const [tooltip, setTooltip] = useState(null);
  const [lockedMessage, setLockedMessage] = useState(false);

  const isUnlocked = (location) => {
    if (location.id === 'Restaurant') {
      return gameState.restaurantUnlocked;
    }
    if (!location.requires) return true;
    return gameState.unlockedTechs.includes(location.requires);
  };

  const handleLockedClick = () => {
    setLockedMessage(true);
    setTimeout(() => setLockedMessage(false), 2000);
  };

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-stone-900 via-stone-900/95 to-transparent pb-2 pt-4">
        <div className="overflow-x-auto scrollbar-hide">
          <div className="flex items-center justify-start gap-2 px-4 min-w-max mx-auto" style={{ maxWidth: '100%' }}>
            {LOCATIONS.map((location) => {
              const unlocked = isUnlocked(location);
              const isCurrent = currentPage === location.id;

              if (!unlocked) {
                return (
                  <motion.button
                    key={location.id}
                    onClick={handleLockedClick}
                    onMouseEnter={() => setTooltip(location.id)}
                    onMouseLeave={() => setTooltip(null)}
                    whileTap={{ scale: 0.95 }}
                    className="relative flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-stone-800/40 border border-stone-700/30 opacity-40"
                  >
                    <span className="text-xl opacity-50">{location.icon}</span>
                    <span className="absolute top-1 right-1 text-xs">🔒</span>
                    {tooltip === location.id && (
                      <div className="absolute bottom-full mb-2 px-2 py-1 bg-stone-900 rounded text-xs text-stone-300 whitespace-nowrap">
                        {location.label}
                      </div>
                    )}
                  </motion.button>
                );
              }

              return (
                <Link key={location.id} to={createPageUrl(location.id)}>
                  <motion.button
                    onMouseEnter={() => setTooltip(location.id)}
                    onMouseLeave={() => setTooltip(null)}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className={`relative flex flex-col items-center justify-center w-14 h-14 rounded-xl transition-all ${
                      isCurrent
                        ? 'bg-amber-700 border-2 border-amber-500 shadow-lg shadow-amber-500/50'
                        : 'bg-stone-700/60 border border-stone-600/40 hover:bg-stone-600/60'
                    }`}
                  >
                    <span className="text-2xl">{location.icon}</span>
                    {isCurrent && (
                      <motion.div
                        className="absolute -bottom-1 w-8 h-1 bg-amber-400 rounded-full"
                        layoutId="current-location"
                      />
                    )}
                    {tooltip === location.id && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute bottom-full mb-2 px-2 py-1 bg-stone-900 rounded text-xs text-stone-300 whitespace-nowrap border border-stone-700"
                      >
                        {location.label}
                      </motion.div>
                    )}
                  </motion.button>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Locked message */}
      {lockedMessage && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="fixed bottom-20 left-1/2 transform -translate-x-1/2 z-50 bg-red-900/90 backdrop-blur-sm px-4 py-2 rounded-xl border border-red-700/50 shadow-xl"
        >
          <p className="text-red-100 text-sm whitespace-nowrap">まだこの場所には行けない。</p>
        </motion.div>
      )}

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </>
  );
}