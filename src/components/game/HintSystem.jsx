import React, { useEffect, useState } from 'react';
import { useGame } from './GameProvider';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, X } from 'lucide-react';

const HINTS = [
  {
    id: 'rope_ready',
    condition: (inv) => inv.plantFiber >= 10,
    message: '蔓が集まってきた。縄が作れそうだ。',
    icon: '🪢'
  },
  {
    id: 'pottery_ready',
    condition: (inv) => inv.clay >= 5,
    message: '粘土が増えてきた。土器に挑戦できるかもしれない。',
    icon: '🏺'
  },
  {
    id: 'trap_materials',
    condition: (inv) => inv.wood >= 5 && inv.stone >= 3,
    message: '罠を作る材料が揃ってきた。',
    icon: '🪤'
  },
  {
    id: 'trap_created',
    condition: (inv) => inv.trap >= 1,
    message: '罠が完成した！狩りの成功率が上がるはず。',
    icon: '✨'
  },
  {
    id: 'axe_materials',
    condition: (inv) => inv.wood >= 3 && inv.stone >= 5,
    message: '石斧の材料が揃ってきた。技術ツリーを確認してみよう。',
    icon: '🪓'
  },
  {
    id: 'meat_collected',
    condition: (inv) => inv.meat >= 3,
    message: '肉が集まってきた。料理を作れるかもしれない。',
    icon: '🥩'
  },
  {
    id: 'bones_collected',
    condition: (inv) => inv.bones >= 5,
    message: '骨が集まった。骨スープや道具の材料になる。',
    icon: '🦴'
  },
  {
    id: 'many_resources',
    condition: (inv) => inv.wood >= 10 && inv.stone >= 10,
    message: '資源が豊富になってきた。新しい技術を研究しよう。',
    icon: '📚'
  },
  {
    id: 'first_worker',
    condition: (inv, state) => state.workers.length === 1,
    message: '初めてのバイトを雇った！経験を積ませて育てよう。',
    icon: '👤'
  },
  {
    id: 'restaurant_ready',
    condition: (inv, state) => state.unlockedRecipes.length >= 2,
    message: 'レシピが増えてきた。店を開く準備が整いつつある。',
    icon: '🍽️'
  }
];

export default function HintSystem() {
  const { gameState } = useGame();
  const [currentHint, setCurrentHint] = useState(null);
  const [shownHints, setShownHints] = useState(() => {
    const saved = localStorage.getItem('jomonShownHints');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    // Check for new hints
    const newHint = HINTS.find(hint => {
      if (shownHints.includes(hint.id)) return false;
      return hint.condition(gameState.inventory, gameState);
    });

    if (newHint && !currentHint) {
      setCurrentHint(newHint);
      const updated = [...shownHints, newHint.id];
      setShownHints(updated);
      localStorage.setItem('jomonShownHints', JSON.stringify(updated));
    }
  }, [gameState.inventory, gameState.workers, gameState.unlockedRecipes, shownHints, currentHint]);

  const closeHint = () => {
    setCurrentHint(null);
  };

  return (
    <AnimatePresence>
      {currentHint && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 max-w-sm w-full px-4"
        >
          <div className="bg-gradient-to-br from-amber-600 to-amber-800 rounded-2xl shadow-2xl border-2 border-amber-400/50 p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-amber-900/50 rounded-full flex items-center justify-center">
                  <span className="text-xl">{currentHint.icon}</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Lightbulb className="w-4 h-4 text-yellow-300" />
                  <p className="text-yellow-100 text-xs font-semibold">ヒント</p>
                </div>
                <p className="text-white text-sm leading-relaxed">{currentHint.message}</p>
              </div>
              <button
                onClick={closeHint}
                className="flex-shrink-0 text-amber-200 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}