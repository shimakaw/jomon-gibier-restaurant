import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ActionButton from './ActionButton';

const TUTORIAL_MESSAGES = {
  0: {
    title: 'ようこそ、縄文の森へ！',
    message: 'わたしはユラ。この森で暮らしているの。\nまずは "森へ行く" をタップして探索してみよう！',
    icon: '👧',
    showDog: true
  },
  1: {
    title: '森での採集',
    message: '森では、山菜や木の実が見つかるよ。\nさあ、"採取する"をタップしてみて！\nクルンもいっしょについてきたよ。',
    icon: '👧',
    showDog: true
  },
  2: {
    title: '資源を集めた！',
    message: '採れたものは資源だよ。\n資源を使って新しい技術をおぼえられるんだ。\nクルンも手伝ってくれるね！',
    icon: '👧',
    showDog: true
  },
  3: {
    title: '縄を作ろう',
    message: '次は、クラフトページに行って\n"縄（ロープ）" を作ってみよう。\n縄を作ると、罠が作れるんだよ。',
    icon: '👧',
    showDog: false
  },
  4: {
    title: '縄ができた！',
    message: '縄ができたね！\nこれで簡単な罠が作れるようになったよ。\nクルンもうれしそう！',
    icon: '👧',
    showDog: true
  },
  5: {
    title: '罠を仕掛けよう',
    message: 'もう一度森へ行って、\n"罠を仕掛ける" を試してみよう。\nうまく動物がつかまるといいね。',
    icon: '👧',
    showDog: false
  },
  6: {
    title: '狩りの知恵',
    message: '鹿をとれたら、クルンがきっと喜ぶよ！\n狩りをするとスキルが上がっていくよ。\n食べ物が手に入ったら、料理ページで焼いてみよう。',
    icon: '👧',
    showDog: true,
    extraInfo: true
  },
  7: {
    title: '料理を食べよう',
    message: '料理を食べると体力が回復するよ。\nクルンは鹿のお肉が大好きで、食べるとすごく元気になるの！\nこれで今日の準備は完了だ！',
    icon: '👧',
    showDog: true
  },
  8: {
    title: '毎日やること',
    message: '毎日やることは3つ！\n① 森で採集\n② 技術を磨く（クラフト/狩り/料理）\n③ 食べて休む\nこうやって少しずつ成長していくんだよ。',
    icon: '👧',
    showDog: false
  },
  9: {
    title: 'チュートリアル完了！',
    message: '基本はマスターしたね！\nあとは自由に遊んでみよう。\n新しい技術や料理を試してみてね！\nクルンとわたしは、ときどきアドバイスにくるよ！',
    icon: '👧',
    showDog: true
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
          className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-3xl w-full max-w-md border-4 border-amber-600/50 shadow-2xl flex flex-col"
          style={{ maxHeight: '70vh' }}
        >
          {/* Character portraits - fixed */}
          <div className="flex-shrink-0 pt-6 px-6">
            <div className="flex items-center justify-center gap-3 mb-4">
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-amber-950/50 rounded-full p-3 border-2 border-amber-500/50"
              >
                <span className="text-4xl">{content.icon}</span>
              </motion.div>
              {content.showDog && (
                <motion.div
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="bg-amber-950/50 rounded-full p-2 border-2 border-amber-500/50"
                >
                  <span className="text-2xl">🐕</span>
                </motion.div>
              )}
            </div>
            <div className="text-center mb-3">
              <div className="bg-amber-950/40 rounded-2xl px-4 py-2 inline-block">
                <p className="text-amber-300 text-sm font-medium">ユラ{content.showDog && ' & クルン'}</p>
              </div>
            </div>
            <h3 className="text-xl font-bold text-amber-100 mb-3 text-center">{content.title}</h3>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto px-6" style={{ minHeight: 0 }}>
            <p className="text-amber-100 text-base leading-relaxed whitespace-pre-line mb-4 text-center">
              {content.message}
            </p>
            
            {content.extraInfo && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-stone-900/50 rounded-xl p-3 mb-4 text-left"
              >
                <p className="text-amber-200 text-xs font-bold mb-1">🐕 クルンについて</p>
                <p className="text-amber-100/80 text-xs leading-relaxed">
                  この子はクルン。縄文犬っていって、ずっと昔から人といっしょに暮らしてきたんだよ。
                  お肉だけじゃなくて、骨もかじると力が出るんだって。
                </p>
              </motion.div>
            )}
          </div>

          {/* Fixed button at bottom */}
          <div className="flex-shrink-0 px-6 pb-6 pt-4 border-t border-amber-700/30">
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