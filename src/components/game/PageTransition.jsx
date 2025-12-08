import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PageTransition({ children, pageName }) {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [prevPage, setPrevPage] = useState(pageName);

  useEffect(() => {
    if (prevPage !== pageName) {
      setIsTransitioning(true);
      setTimeout(() => {
        setPrevPage(pageName);
        setIsTransitioning(false);
      }, 800);
    }
  }, [pageName, prevPage]);

  return (
    <>
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            className="fixed inset-0 z-50 bg-gradient-to-r from-transparent via-stone-900/95 to-transparent flex items-center justify-center pointer-events-none"
          >
            <motion.div
              animate={{ 
                x: [0, 10, 0, 10, 0],
              }}
              transition={{ 
                duration: 0.8,
                times: [0, 0.25, 0.5, 0.75, 1],
                repeat: 0
              }}
              className="text-6xl"
            >
              🚶
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </>
  );
}