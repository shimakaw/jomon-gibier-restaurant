import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { GameProvider } from '@/components/game/GameProvider';

function TitleContent() {
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowMenu(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-900 via-amber-950 to-stone-900 flex flex-col items-center justify-center p-4 overflow-hidden relative">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-amber-500/30 rounded-full"
            initial={{ 
              x: Math.random() * window.innerWidth,
              y: window.innerHeight + 10,
              scale: Math.random() * 2 + 0.5
            }}
            animate={{ 
              y: -10,
              transition: {
                duration: Math.random() * 10 + 10,
                repeat: Infinity,
                ease: 'linear'
              }
            }}
          />
        ))}
      </div>

      {/* Fire glow effect */}
      <motion.div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-96 h-64 bg-gradient-to-t from-orange-600/20 via-amber-500/10 to-transparent rounded-full blur-3xl"
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.5, 0.7, 0.5]
        }}
        transition={{ duration: 3, repeat: Infinity }}
      />

      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, type: 'spring' }}
        className="text-center z-10"
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <span className="text-8xl drop-shadow-2xl">🦌</span>
        </motion.div>
        
        <motion.h1
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-5xl sm:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 mt-6 tracking-tight"
          style={{ fontFamily: 'serif' }}
        >
          JOMON
        </motion.h1>
        
        <motion.h2
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-3xl sm:text-4xl font-bold text-amber-100/90 tracking-widest mt-2"
        >
          GIBIER
        </motion.h2>
        
        <motion.p
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="text-lg text-amber-300/70 mt-3 tracking-[0.3em]"
        >
          RESTAURANT
        </motion.p>
      </motion.div>

      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-16 space-y-4 z-10"
          >
            <Link to={createPageUrl('Hub')}>
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(217, 119, 6, 0.3)' }}
                whileTap={{ scale: 0.95 }}
                className="w-56 py-4 bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 text-amber-100 text-xl font-bold rounded-2xl shadow-xl border border-amber-500/30 tracking-wide"
              >
                Start Game
              </motion.button>
            </Link>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                localStorage.removeItem('jomonGameState');
                window.location.reload();
              }}
              className="w-56 py-3 bg-stone-800/60 text-stone-300 font-medium rounded-xl border border-stone-600/30 block mx-auto hover:bg-stone-700/60 transition-colors"
            >
              New Game
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 text-stone-500 text-sm z-10"
      >
        A Prehistoric Cooking Simulation
      </motion.p>
    </div>
  );
}

export default function Title() {
  return (
    <GameProvider>
      <TitleContent />
    </GameProvider>
  );
}