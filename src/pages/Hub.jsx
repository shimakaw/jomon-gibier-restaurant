import React from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import StaminaBar from '@/components/game/StaminaBar';
import NavigationHub from '@/components/game/NavigationHub';
import ActionButton from '@/components/game/ActionButton';
import HintSystem from '@/components/game/HintSystem';
import MiniMapNavigation from '@/components/game/MiniMapNavigation';
import TutorialBubble from '@/components/game/TutorialBubble';
import TaskPanel from '@/components/game/TaskPanel';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

function HubContent() {
  const { gameState, endDay, advanceTutorial, completeTutorial, SEASONS } = useGame();
  const [showDayEnd, setShowDayEnd] = useState(false);
  const [dayEndMessage, setDayEndMessage] = useState('');
  const season = SEASONS[gameState.season];

  const handleTutorialNext = () => {
    if (gameState.tutorial.step === 9) {
      completeTutorial();
    } else {
      advanceTutorial();
    }
  };

  const handleEndDay = () => {
    let message = '';
    if (!gameState.ateToday) {
      message = '何も食べずに一日を終えた。体力の上限が下がってしまった…';
    } else {
      message = 'きちんと食べたので、明日も元気に動けそうだ。';
    }
    setDayEndMessage(message);
    setShowDayEnd(true);
    
    setTimeout(() => {
      endDay();
      setTimeout(() => setShowDayEnd(false), 500);
    }, 2500);
  };

  return (
    <div className="min-h-screen relative overflow-hidden p-4 pb-24">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1600&q=80" 
          alt="Forest background"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-stone-900/70 via-stone-900/60 to-stone-900/80" />
      </div>
      
      <TutorialBubble step={gameState.tutorial.step} onNext={handleTutorialNext} show={gameState.tutorial.step === 0 || gameState.tutorial.step === 2 || gameState.tutorial.step === 4 || gameState.tutorial.step === 8 || gameState.tutorial.step === 9} />
      <HintSystem />
      <div className="max-w-lg mx-auto space-y-6 relative z-10">
        <StaminaBar />
        <ResourceBar />

        {!gameState.tutorial.completed && <TaskPanel />}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-amber-900/80 to-stone-800/80 backdrop-blur-md rounded-3xl p-6 border-2 border-amber-700/50 shadow-2xl"
          style={{
            boxShadow: 'inset 0 -4px 8px rgba(0,0,0,0.4), 0 8px 24px rgba(0,0,0,0.6)'
          }}
        >
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-amber-100 mb-1">集落</h1>
            <p className="text-amber-300/60 text-sm">
              {season.icon} {season.name} • {season.flavorNote}
            </p>
          </div>

          <NavigationHub />

          {gameState.currentStamina <= 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-red-900/40 rounded-2xl p-4 border border-red-700/30"
            >
              <p className="text-red-300 text-center">
                疲れ果ててしまった…。今日はもう動けない。
              </p>
            </motion.div>
          )}

          <div className="mt-6 flex justify-center">
            <ActionButton onClick={handleEndDay} disabled={showDayEnd} variant="secondary" icon="🌙">
              寝る／一日を終える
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

        {/* Day end notification */}
        <AnimatePresence>
          {showDayEnd && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            >
              <motion.div
                initial={{ scale: 0.8, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-gradient-to-br from-indigo-900 to-stone-800 rounded-3xl p-8 max-w-sm w-full border-2 border-indigo-600/50 text-center"
              >
                <div className="text-6xl mb-4">🌙</div>
                <h3 className="text-xl font-bold text-indigo-100 mb-3">一日が終わる</h3>
                <p className={`text-sm mb-4 ${gameState.ateToday ? 'text-green-300' : 'text-red-300'}`}>
                  {dayEndMessage}
                </p>
                <div className="bg-stone-900/50 rounded-xl p-3 mt-4">
                  <p className="text-stone-400 text-xs mb-2">眠って体力が回復した</p>
                  <p className="text-green-400 text-sm font-bold">新しい一日の始まりだ</p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <MiniMapNavigation currentPage="Hub" />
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