import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ActionButton from './ActionButton';

const TUTORIAL_MESSAGES = {
  0: {
    title: 'ようこそ、縄文の森へ！',
    message: 'まずは "森へ行く" をタップして探索してみよう。',
    icon: '🌲'
  },
  1: {
    title: '森での採集',
    message: '森では、山菜や木の実を採集できるよ。\n"採取する" をタップしてみよう。',
    icon: '🍄'
  },
  2: {
    title: '資源を集めた！',
    message: '採れたものは資源だよ。\n資源を使って技術をアンロックできるんだ。',
    icon: '✨'
  },
  3: {
    title: '縄を作ろう',
    message: '次は、クラフトページに行って\n"縄（ロープ）" を作ってみよう。\nこれは罠作りの基本技術だよ。',
    icon: '🪢'
  },
  4: {
    title: '縄ができた！',
    message: '縄ができたね！\nこれで簡単な罠が作れるようになったよ。',
    icon: '🎉'
  },
  5: {
    title: '罠を仕掛けよう',
    message: 'もう一度森へ行って、\n"罠を仕掛ける" を試してみよう。',
    icon: '🪤'
  },
  6: {
    title: 'スキルアップ！',
    message: '狩りをするとスキルが上がっていくよ。\n食べ物が手に入ったら、料理ページで\n"焼く" を試してみよう。',
    icon: '🔥'
  },
  7: {
    title: '料理を食べよう',
    message: '料理を食べると体力が回復するよ。\nこれで今日の生き延びる準備は完了だ！',
    icon: '🍖'
  },
  8: {
    title: '毎日やること',
    message: '毎日やることは3つ！\n① 森で採集\n② 技術を磨く（クラフト/狩り/料理）\n③ 食べて休む\nこれを繰り返すことで少しずつ成長していくよ。',
    icon: '📋'
  },
  9: {
    title: 'チュートリアル完了！',
    message: '基本はマスターした！\nあとは自由に遊んでみよう。\n新しい技術や料理を試してみてね！',
    icon: '🎊'
  }
};

export default function TutorialBubble({ step, onNext, show = true }) {
  if (!show || step >= 10) return null;

  const content = TUTORIAL_MESSAGES[step];
  if (!content) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60] px-4"
      >
        <motion.div
          initial={{ scale: 0.8, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 20 }}
          className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-3xl p-8 max-w-md w-full mx-auto border-4 border-amber-600/50 shadow-2xl"
        >
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="text-7xl mb-4"
            >
              {content.icon}
            </motion.div>
            <h3 className="text-2xl font-bold text-amber-100 mb-4">{content.title}</h3>
            <p className="text-amber-100 text-base leading-relaxed whitespace-pre-line mb-6">
              {content.message}
            </p>
            <div className="flex justify-center">
              <ActionButton onClick={onNext} variant="primary" size="lg" className="min-w-[200px]">
                わかった！
              </ActionButton>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}