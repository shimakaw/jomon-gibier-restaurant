import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ActionButton from './ActionButton';

export default function StandardDialog({ 
  show, 
  onClose, 
  title, 
  children, 
  icon,
  buttonText = '閉じる',
  buttonVariant = 'primary'
}) {
  if (!show) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60] px-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-gradient-to-br from-stone-800 to-stone-900 rounded-3xl w-full max-w-md border-4 border-stone-700/50 shadow-2xl flex flex-col"
          style={{ maxHeight: '70vh' }}
        >
          {/* Header with icon and title - fixed */}
          <div className="flex-shrink-0 text-center pt-6 px-6">
            {icon && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="text-6xl mb-3"
              >
                {icon}
              </motion.div>
            )}
            {title && (
              <h3 className="text-2xl font-bold text-stone-100 mb-4">{title}</h3>
            )}
          </div>

          {/* Scrollable content area */}
          <div className="flex-1 overflow-y-auto px-6 pb-4" style={{ minHeight: 0 }}>
            {children}
          </div>

          {/* Fixed button at bottom */}
          <div className="flex-shrink-0 px-6 pb-6 pt-4 border-t border-stone-700/30">
            <div className="flex justify-center">
              <ActionButton 
                onClick={onClose} 
                variant={buttonVariant} 
                size="lg" 
                className="min-w-[200px]"
              >
                {buttonText}
              </ActionButton>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}