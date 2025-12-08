import React from 'react';
import { motion } from 'framer-motion';
import { useGame } from './GameProvider';

export default function TaskPanel() {
  const { gameState } = useGame();

  if (gameState.tutorial.completed) return null;

  const tasks = [
    { id: 'visitedForest', label: '森へ行く（1回）', done: gameState.dailyTasks.visitedForest },
    { id: 'gathered', label: '資源を採集する', done: gameState.dailyTasks.gathered },
    { id: 'crafted', label: 'クラフトで何か1つ作る', done: gameState.dailyTasks.crafted },
    { id: 'cooked', label: '食べ物を1つ調理 or 食べる', done: gameState.dailyTasks.cooked || gameState.dailyTasks.ate },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-amber-900/40 to-stone-800/40 rounded-2xl p-4 border border-amber-700/30"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">📋</span>
        <h3 className="text-amber-100 font-bold text-lg">今日やること</h3>
      </div>
      <div className="space-y-2">
        {tasks.map((task, i) => (
          <motion.div
            key={task.id}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className={`flex items-center gap-3 p-2 rounded-lg ${task.done ? 'bg-green-900/30' : 'bg-stone-800/50'}`}
          >
            <span className="text-xl">{task.done ? '✅' : '⬜'}</span>
            <span className={`text-sm ${task.done ? 'text-green-300 line-through' : 'text-stone-300'}`}>
              {task.label}
            </span>
          </motion.div>
        ))}
      </div>
      {gameState.tutorial.step > 0 && (
        <p className="text-amber-400/60 text-xs mt-3 text-center">
          チュートリアル進行中...（{gameState.tutorial.step}/9）
        </p>
      )}
    </motion.div>
  );
}