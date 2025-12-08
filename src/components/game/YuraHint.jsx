import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const YURA_HINTS = {
  deerMeat: {
    title: '鹿肉のこと',
    message: '鹿のお肉は、焼くとおいしいけど長く持たないんだ。\nだから、干したり、煙でいぶしたりして"保存食"にするんだよ。',
    icon: '🦌'
  },
  bones: {
    title: '骨の使い道',
    message: '骨はスープにしたり、道具にしたりできるんだよ！\n捨てないでね。',
    icon: '🦴'
  },
  preservation: {
    title: '保存の技術',
    message: '煙でいぶすと、お肉が長く持つようになるよ。\n"燻製"って技術をおぼえると作れるんだ。',
    icon: '🔥'
  },
  kurun: {
    title: 'クルンの好物',
    message: 'クルンは鹿のお肉が大好きで、食べるとすごく元気になるの！\n骨もかじるのが好きだよ。',
    icon: '🐕'
  }
};

export default function YuraHint({ hintKey, onClose, show = true }) {
  if (!show || !hintKey) return null;

  const hint = YURA_HINTS[hintKey];
  if (!hint) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-4 w-full max-w-md"
      >
        <div className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-2xl p-4 border-2 border-amber-600/50 shadow-2xl">
          <div className="flex items-start gap-3">
            <div className="bg-amber-950/50 rounded-full p-2 border-2 border-amber-500/50 flex-shrink-0">
              <span className="text-2xl">👧</span>
            </div>
            <div className="flex-1">
              <p className="text-amber-300 text-xs font-medium mb-1">ユラからのヒント</p>
              <h4 className="text-amber-100 font-bold text-sm mb-1">{hint.title}</h4>
              <p className="text-amber-100/90 text-xs leading-relaxed whitespace-pre-line">
                {hint.message}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-amber-300 hover:text-amber-100 text-xl flex-shrink-0"
            >
              ×
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}