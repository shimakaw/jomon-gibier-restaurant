import React from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import NavigationHub from '@/components/game/NavigationHub';
import ActionButton from '@/components/game/ActionButton';
import HintSystem from '@/components/game/HintSystem';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

function HubContent() {
  const { gameState, advanceDay, SEASONS } = useGame();
  const season = SEASONS[gameState.season];

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-900 via-stone-800 to-stone-900 p-4">
      <HintSystem />
      <div className="max-w-lg mx-auto space-y-6">
        <ResourceBar />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-amber-900/40 to-stone-800/40 rounded-3xl p-6 border border-amber-800/30 shadow-2xl"
        >
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-amber-100 mb-1">集落</h1>
            <p className="text-amber-300/60 text-sm">
              {season.icon} {season.name} • {season.flavorNote}
            </p>
          </div>

          <NavigationHub />

          <div className="mt-6 flex justify-center">
            <ActionButton onClick={advanceDay} variant="secondary" icon="🌙">
              一日を終える
            </ActionButton>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 gap-3"
        >
          <div className="bg-stone-800/60 rounded-2xl p-4 border border-stone-700/30">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">📜</span>
              <span className="text-stone-300 font-medium">技術</span>
            </div>
            <p className="text-3xl font-bold text-amber-400">{gameState.unlockedTechs.length}</p>
            <p className="text-stone-500 text-sm">習得済み</p>
          </div>
          <div className="bg-stone-800/60 rounded-2xl p-4 border border-stone-700/30">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">👥</span>
              <span className="text-stone-300 font-medium">バイト</span>
            </div>
            <p className="text-3xl font-bold text-teal-400">{gameState.workers.length}</p>
            <p className="text-stone-500 text-sm">雇用中</p>
          </div>
          <div className="bg-stone-800/60 rounded-2xl p-4 border border-stone-700/30">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">🦌</span>
              <span className="text-stone-300 font-medium">狩り</span>
            </div>
            <p className="text-3xl font-bold text-red-400">{gameState.totalHunts}</p>
            <p className="text-stone-500 text-sm">成功数</p>
          </div>
          <div className="bg-stone-800/60 rounded-2xl p-4 border border-stone-700/30">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">🍽️</span>
              <span className="text-stone-300 font-medium">お客様</span>
            </div>
            <p className="text-3xl font-bold text-orange-400">{gameState.customersServed}</p>
            <p className="text-stone-500 text-sm">接客数</p>
          </div>
        </motion.div>

        <div className="text-center">
          <Link to={createPageUrl('Title')}>
            <button className="text-stone-500 text-sm hover:text-stone-400 transition-colors">
              ← タイトルに戻る
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Hub() {
  return (
    <GameProvider>
      <HubContent />
    </GameProvider>
  );
}